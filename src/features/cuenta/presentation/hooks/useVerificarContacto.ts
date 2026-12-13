import { useCallback, useEffect, useState } from "react";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import { ok } from "../../../../core/result/Result";
import {
  type Canal,
  canalesPendientes,
  type CuentaFallo,
  type EstadoContacto,
  mensajeCuentaFallo,
  mensajeFalloEnvioCorreo,
  SEGUNDOS_REENVIO,
} from "../../domain/Cuenta";
import type { DependenciasCuenta } from "../DependenciasCuenta";

interface Envio {
  /** Momento (ms) desde el que se puede pedir otro código. */
  disponibleEn: number;
  destino: string | null;
  aviso: string | null;
}

interface Inicio {
  estado: EstadoContacto;
  canal: Canal | null;
  envio: Envio | null;
}

function aEnvio(
  r: Awaited<ReturnType<DependenciasCuenta["enviarCodigo"]["ejecutar"]>>,
  canal: Canal,
): Envio {
  if (r.ok)
    return {
      disponibleEn: Date.now() + r.value.reintentoEnSegundos * 1000,
      destino: r.value.destino || null,
      aviso: null,
    };
  const segundos =
    r.error.tipo === "espera" ? (r.error.segundos ?? SEGUNDOS_REENVIO) : 0;
  return {
    disponibleEn: Date.now() + segundos * 1000,
    destino: null,
    aviso:
      canal === "correo"
        ? mensajeFalloEnvioCorreo(r.error)
        : mensajeCuentaFallo(r.error),
  };
}

/** El teléfono sin registrar no puede recibir SMS: primero hay que pedir el número. */
function necesitaTelefono(estado: EstadoContacto, canal: Canal | null) {
  return canal === "telefono" && !estado.telefono;
}

/**
 * Verificación de correo y teléfono (HU-01.4): consulta el estado, envía el código
 * del primer canal pendiente, cuenta 60 s para reenviar y confirma el código.
 */
export function useVerificarContacto(deps: DependenciasCuenta) {
  const consultar = useCallback(async () => {
    const r = await deps.consultarEstado.ejecutar();
    if (!r.ok) return r;
    const canal = canalesPendientes(r.value)[0] ?? null;
    const envio =
      canal && !necesitaTelefono(r.value, canal)
        ? aEnvio(await deps.enviarCodigo.ejecutar(canal), canal)
        : null;
    return ok<Inicio>({ estado: r.value, canal, envio });
  }, [deps]);
  const inicio = useConsulta<Inicio, CuentaFallo>(consultar);

  const [estadoLocal, setEstadoLocal] = useState<EstadoContacto | null>(null);
  const [canalLocal, setCanalLocal] = useState<Canal | null>(null);
  const [envioLocal, setEnvioLocal] = useState<Envio | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [errorCodigo, setErrorCodigo] = useState<string | null>(null);
  const [ahora, setAhora] = useState(() => Date.now());

  const estado = estadoLocal ?? inicio.datos?.estado ?? null;
  const canal = estadoLocal ? canalLocal : (inicio.datos?.canal ?? null);
  const envio = envioLocal ?? inicio.datos?.envio ?? null;
  const segundosReenvio = envio
    ? Math.max(0, Math.ceil((envio.disponibleEn - ahora) / 1000))
    : 0;

  useEffect(() => {
    if (segundosReenvio <= 0) return;
    const t = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(t);
  }, [segundosReenvio]);

  const enviar = useCallback(
    async (destinoCanal: Canal, telefono?: string) => {
      setEnviando(true);
      const nuevo = aEnvio(
        await deps.enviarCodigo.ejecutar(destinoCanal, telefono),
        destinoCanal,
      );
      setEnvioLocal(nuevo);
      setAhora(Date.now());
      setEnviando(false);
      return nuevo.aviso === null;
    },
    [deps],
  );

  const reenviar = useCallback(
    async (telefono?: string) => {
      if (!canal || !estado || segundosReenvio > 0 || enviando) return;
      setErrorCodigo(null);
      const exito = await enviar(canal, telefono);
      if (exito && telefono && !estado.telefono) {
        // El backend registró el número: deja de pedirlo.
        setEstadoLocal({ ...estado, telefono });
        setCanalLocal(canal);
      }
    },
    [canal, estado, segundosReenvio, enviando, enviar],
  );

  const confirmar = useCallback(
    async (codigo: string) => {
      if (!canal || !estado || confirmando) return false;
      setConfirmando(true);
      setErrorCodigo(null);
      const r = await deps.confirmarCodigo.ejecutar(canal, codigo);
      setConfirmando(false);
      if (!r.ok) {
        setErrorCodigo(mensajeCuentaFallo(r.error));
        return false;
      }
      const actualizado: EstadoContacto = { ...estado, ...r.value };
      const siguiente = canalesPendientes(actualizado)[0] ?? null;
      setEstadoLocal(actualizado);
      setCanalLocal(siguiente);
      setEnvioLocal(null);
      if (siguiente && !necesitaTelefono(actualizado, siguiente))
        await enviar(siguiente);
      return true;
    },
    [canal, estado, confirmando, deps, enviar],
  );

  return {
    cargando: inicio.cargando,
    errorCarga: inicio.error ? mensajeCuentaFallo(inicio.error) : null,
    sesionExpirada: inicio.error?.tipo === "sesion",
    recargar: inicio.recargar,
    estado,
    canal,
    pideTelefono: estado ? necesitaTelefono(estado, canal) : false,
    destino: envio?.destino ?? null,
    avisoEnvio: envio?.aviso ?? null,
    codigoEnviado: envio !== null && envio.aviso === null,
    segundosReenvio,
    enviando,
    confirmando,
    errorCodigo,
    limpiarError: () => setErrorCodigo(null),
    reenviar,
    confirmar,
    completo: estado?.puedePublicarYComprar === true,
  };
}
