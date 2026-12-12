import React, { createContext, ReactNode, useContext } from "react";
import type { ObtenerCatalogosPublicacion } from "../../publicar/application/ObtenerCatalogosPublicacion";
import type {
  EnviarReporteVerificacion,
  ListarVerificacionesPendientes,
  ObtenerSolicitudVerificacion,
  SolicitarVerificacion,
} from "../application/CasosVerificacion";

export interface DependenciasVerificacion {
  solicitar: SolicitarVerificacion;
  listarPendientes: ListarVerificacionesPendientes;
  obtenerSolicitud: ObtenerSolicitudVerificacion;
  enviarReporte: EnviarReporteVerificacion;
  /** Guía de condiciones para el formulario del reporte. */
  obtenerCatalogos: ObtenerCatalogosPublicacion;
}

const Contexto = createContext<DependenciasVerificacion | null>(null);

export function DependenciasVerificacionProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasVerificacion;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasVerificacion(): DependenciasVerificacion {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error(
      "Falta DependenciasVerificacionProvider en la raíz de la app",
    );
  }
  return dependencias;
}
