import type { HttpClient } from "../core/http/HttpClient";
import type { ObtenerCatalogosPublicacion } from "../features/publicar/application/ObtenerCatalogosPublicacion";
import {
  EnviarReporteVerificacion,
  ListarVerificacionesPendientes,
  ObtenerSolicitudVerificacion,
  SolicitarVerificacion,
} from "../features/verificacion/application/CasosVerificacion";
import { HttpVerificacionRepository } from "../features/verificacion/infrastructure/HttpVerificacionRepository";
import type { DependenciasVerificacion } from "../features/verificacion/presentation/DependenciasVerificacion";

/** Raíz de composición (IoC) de la verificación de artículos (HU-04.2). */
export function crearDependenciasVerificacion(
  http: HttpClient,
  obtenerCatalogos: ObtenerCatalogosPublicacion,
): DependenciasVerificacion {
  const repo = new HttpVerificacionRepository(http);
  return {
    solicitar: new SolicitarVerificacion(repo),
    listarPendientes: new ListarVerificacionesPendientes(repo),
    obtenerSolicitud: new ObtenerSolicitudVerificacion(repo),
    enviarReporte: new EnviarReporteVerificacion(repo),
    obtenerCatalogos,
  };
}
