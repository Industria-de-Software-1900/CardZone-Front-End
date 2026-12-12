import { useCallback, useMemo, useState } from "react";
import type { OpcionCondicion } from "../../../../components/SelectorCondicion";
import {
  CODIGOS_CONDICION,
  textoCondicion,
} from "../../../../core/condicion/condicion";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import {
  hayErroresReporte,
  validarReporte,
  type ErroresReporte,
} from "../../domain/entities/SolicitudVerificacion";
import type { DependenciasVerificacion } from "../DependenciasVerificacion";
import { mensajeVerificacionFallo } from "../mensajesVerificacion";

/** Formulario del reporte del verificador sobre una solicitud. */
export function useReporteVerificacion(
  deps: DependenciasVerificacion,
  solicitudId: string,
) {
  const consultarSolicitud = useCallback(
    () => deps.obtenerSolicitud.ejecutar(solicitudId),
    [deps, solicitudId],
  );
  const consultarCatalogos = useCallback(
    () => deps.obtenerCatalogos.ejecutar(),
    [deps],
  );
  const solicitud = useConsulta(consultarSolicitud);
  const catalogos = useConsulta(consultarCatalogos);

  const [autentico, setAutentico] = useState<boolean | null>(null);
  const [condicionVerificada, setCondicion] = useState<string | null>(null);
  const [observaciones, setObservaciones] = useState("");
  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);

  const tipo = solicitud.datos?.tipo ?? null;

  /** Guía del backend; si no cargó, los códigos de la escala sin descripción. */
  const opcionesCondicion: OpcionCondicion[] = useMemo(() => {
    if (!tipo) return [];
    const guia =
      tipo === "carta"
        ? catalogos.datos?.condicionesCarta
        : catalogos.datos?.condicionesVideojuego;
    return guia?.length
      ? guia
      : CODIGOS_CONDICION[tipo].map((c) => ({
          id: c,
          etiqueta: textoCondicion(c),
        }));
  }, [catalogos.datos, tipo]);

  const errores: ErroresReporte & { autentico?: string } = useMemo(() => {
    if (!intentado || !tipo) return {};
    if (autentico === null) {
      return { autentico: "Indica si el artículo es auténtico." };
    }
    return validarReporte(
      { autentico, condicionVerificada, observaciones },
      tipo,
    );
  }, [autentico, condicionVerificada, intentado, observaciones, tipo]);

  const enviar = useCallback(async () => {
    setIntentado(true);
    const datos = solicitud.datos;
    if (!datos || autentico === null || enviando) return;
    const reporte = { autentico, condicionVerificada, observaciones };
    if (hayErroresReporte(validarReporte(reporte, datos.tipo))) return;
    setEnviando(true);
    setErrorEnvio(null);
    const r = await deps.enviarReporte.ejecutar(datos, reporte);
    setEnviando(false);
    if (r.ok) setEnviado(true);
    else setErrorEnvio(mensajeVerificacionFallo(r.error));
  }, [
    autentico,
    condicionVerificada,
    deps,
    enviando,
    observaciones,
    solicitud.datos,
  ]);

  return {
    solicitud: solicitud.datos,
    cargando: solicitud.cargando,
    errorCarga: solicitud.error
      ? mensajeVerificacionFallo(solicitud.error)
      : null,
    sinPermiso: solicitud.error?.tipo === "sin-permiso",
    recargar: solicitud.recargar,
    opcionesCondicion,
    cargandoCondiciones: catalogos.cargando,
    autentico,
    condicionVerificada,
    observaciones,
    errores,
    enviando,
    enviado,
    errorEnvio,
    setAutentico,
    setCondicion,
    setObservaciones,
    enviar,
  };
}
