import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import type { Camara, CamaraFallo } from "../../../publicar/application/Camara";
import type { EstadoConexion } from "../../domain/entities/EstadoConexion";
import type { Mensaje } from "../../domain/entities/Mensaje";
import { mensajeDeFallo } from "../../domain/errors/MensajesFallo";
import type { ConexionChat } from "../../domain/repositories/ConexionChat";
import { integrarMensaje } from "../../domain/services/conversacion";
import type {
  CargarConversacion,
  EnviarMensajeFoto,
  EnviarMensajeTexto,
  MarcarConversacionLeida,
} from "../../application/CasosMensajes";

export type OrigenFotoChat = "camara" | "galeria";

export interface CasosChat {
  cargar: CargarConversacion;
  marcarLeida: MarcarConversacionLeida;
  enviarTexto: EnviarMensajeTexto;
  enviarFoto: EnviarMensajeFoto;
  conexion: ConexionChat;
  camara: Camara;
}

function mensajeCamara(fallo: CamaraFallo): string {
  return fallo === "sin-permiso"
    ? "Permita el acceso a la cámara en los ajustes del teléfono para tomar la foto."
    : "No se pudo abrir la cámara o la galería. Intente de nuevo.";
}

/**
 * ViewModel del chat: carga el historial, recibe mensajes en vivo, muestra el estado de la
 * conexión (la reconexión es automática en el adaptador) y envía texto o fotos.
 */
export function useChat(conversacionId: string, casos: CasosChat) {
  const { cargar, marcarLeida, enviarTexto, enviarFoto, conexion, camara } =
    casos;
  const [vivos, setVivos] = useState<Mensaje[]>([]);
  const [estadoConexion, setEstadoConexion] = useState<EstadoConexion>(
    conexion.estado,
  );
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const montado = useRef(true);

  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
    };
  }, []);

  const carga = useConsulta(
    useCallback(
      () => cargar.ejecutar(conversacionId),
      [cargar, conversacionId],
    ),
  );
  const conversacion = carga.datos?.conversacion ?? null;
  const mensajes = useMemo(
    () =>
      vivos.reduce(
        (lista, m) => integrarMensaje(lista, m),
        carga.datos?.mensajes ?? [],
      ),
    [carga.datos, vivos],
  );

  useEffect(() => {
    const dejarEstado = conexion.alCambiarEstado(setEstadoConexion);
    const dejarMensajes = conexion.alRecibir((mensaje) => {
      if (mensaje.conversacionId !== conversacionId) return;
      setVivos((previos) => integrarMensaje(previos, mensaje));
      if (!mensaje.esMio) void marcarLeida.ejecutar(conversacionId);
    });
    void conexion.conectar();
    return () => {
      dejarEstado();
      dejarMensajes();
    };
  }, [conexion, conversacionId, marcarLeida]);

  const recibirEnvio = useCallback(
    (resultado: Awaited<ReturnType<EnviarMensajeTexto["ejecutar"]>>) => {
      if (!montado.current) return false;
      if (resultado.ok) {
        setVivos((previos) => integrarMensaje(previos, resultado.value));
        return true;
      }
      setErrorEnvio(mensajeDeFallo(resultado.error));
      return false;
    },
    [],
  );

  /** Devuelve `true` si se envió (la pantalla limpia el campo). */
  const enviar = useCallback(
    async (texto: string): Promise<boolean> => {
      if (enviando) return false;
      setErrorEnvio(null);
      setEnviando(true);
      const resultado = await enviarTexto.ejecutar(conversacionId, texto);
      if (montado.current) setEnviando(false);
      return recibirEnvio(resultado);
    },
    [conversacionId, enviando, enviarTexto, recibirEnvio],
  );

  const adjuntarFoto = useCallback(
    async (origen: OrigenFotoChat) => {
      if (enviando) return;
      setErrorEnvio(null);
      const elegida =
        origen === "camara"
          ? await camara.tomarFoto()
          : await camara.elegirImagen();
      if (!elegida.ok) {
        setErrorEnvio(mensajeCamara(elegida.error));
        return;
      }
      if (elegida.value === null) return;
      setEnviando(true);
      const resultado = await enviarFoto.ejecutar(
        conversacionId,
        elegida.value,
      );
      if (montado.current) setEnviando(false);
      recibirEnvio(resultado);
    },
    [camara, conversacionId, enviando, enviarFoto, recibirEnvio],
  );

  return {
    cargando: carga.cargando,
    fallo: carga.error,
    conversacion,
    mensajes,
    estadoConexion,
    enviando,
    errorEnvio,
    puedeTomarFoto: camara.puedeTomarFoto,
    enviar,
    adjuntarFoto,
    recargar: carga.recargar,
  };
}
