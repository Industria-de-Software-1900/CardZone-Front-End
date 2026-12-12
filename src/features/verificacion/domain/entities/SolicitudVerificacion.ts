import {
  CODIGOS_CONDICION,
  type TipoCondicion,
} from "../../../../core/condicion/condicion";
import type { Pagina } from "../../../../core/paginacion/Pagina";
import type { EstadoPublicacion } from "../../../misPublicaciones/domain/entities/MiPublicacion";
import type { VerificacionArticulo } from "../../../../core/verificacion/estadoVerificacion";

/** Fila de la cola del verificador. */
export interface SolicitudPendiente {
  id: string;
  publicacionId: string;
  titulo: string;
  fotoUrl: string | null;
  tipo: TipoCondicion;
  condicionDeclarada: string;
  /** ISO 8601. */
  solicitadaEn: string;
  vendedor: string;
}

export type PaginaSolicitudes = Pagina<SolicitudPendiente>;

/** Lo que el verificador revisa antes de enviar el reporte. */
export interface SolicitudVerificacion {
  id: string;
  publicacionId: string;
  titulo: string;
  descripcion: string | null;
  tipo: TipoCondicion;
  condicionDeclarada: string;
  fotos: { url: string; esReverso: boolean }[];
  solicitadaEn: string;
}

export interface ReporteVerificacion {
  autentico: boolean;
  /** Condición que confirma el verificador; solo si es auténtico. */
  condicionVerificada: string | null;
  observaciones: string;
}

export type CampoReporte = "condicionVerificada" | "observaciones";
export type ErroresReporte = Partial<Record<CampoReporte, string>>;

export const OBSERVACIONES_MINIMO_RECHAZO = 10;
export const OBSERVACIONES_MAXIMO = 500;

/** Auténtico: exige una condición válida del tipo. No auténtico: exige explicar por qué. */
export function validarReporte(
  reporte: ReporteVerificacion,
  tipo: TipoCondicion,
): ErroresReporte {
  const errores: ErroresReporte = {};
  const observaciones = reporte.observaciones.trim();
  if (reporte.autentico) {
    if (
      !reporte.condicionVerificada ||
      !CODIGOS_CONDICION[tipo].includes(reporte.condicionVerificada)
    ) {
      errores.condicionVerificada = "Selecciona la condición verificada.";
    }
  } else if (observaciones.length < OBSERVACIONES_MINIMO_RECHAZO) {
    errores.observaciones = `Explica por qué no es auténtico (mínimo ${OBSERVACIONES_MINIMO_RECHAZO} caracteres).`;
  }
  if (observaciones.length > OBSERVACIONES_MAXIMO) {
    errores.observaciones = `Máximo ${OBSERVACIONES_MAXIMO} caracteres.`;
  }
  return errores;
}

export const hayErroresReporte = (e: ErroresReporte) =>
  Object.values(e).some(Boolean);

/** El vendedor puede pedirla con el anuncio activo, si nunca la pidió o se la rechazaron. */
export const puedeSolicitarVerificacion = (
  estado: EstadoPublicacion,
  verificacion: VerificacionArticulo | null,
) =>
  estado === "Activa" &&
  (verificacion === null || verificacion.estado === "Rechazada");
