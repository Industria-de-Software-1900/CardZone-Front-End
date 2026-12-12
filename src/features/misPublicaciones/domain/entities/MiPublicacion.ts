import type { VerificacionArticulo } from "../../../../core/verificacion/estadoVerificacion";

/** Estados que devuelve el backend para una publicación (`EstadosPublicacion`). */
export type EstadoPublicacion =
  "Activa" | "Pausada" | "EnNegociacion" | "Vendida" | "Oculta";

export const ESTADOS_PUBLICACION: readonly EstadoPublicacion[] = [
  "Activa",
  "Pausada",
  "EnNegociacion",
  "Vendida",
  "Oculta",
];

/** Filtro de la lista: un estado concreto o todas (sin enviar `Estado`). */
export type FiltroEstado = "Todas" | Exclude<EstadoPublicacion, "Oculta">;

export const FILTROS_ESTADO: readonly FiltroEstado[] = [
  "Todas",
  "Activa",
  "Pausada",
  "EnNegociacion",
  "Vendida",
];

export interface MiPublicacion {
  id: string;
  titulo: string;
  precio: number | null;
  modalidad: string;
  estado: EstadoPublicacion;
  condicionDeclarada: string;
  fotoPrincipal: string | null;
  vistas: number;
  creadoEn: string;
  actualizadoEn: string;
  /** Solicitud de verificación del artículo (HU-04.2); null si nunca se pidió. */
  verificacion: VerificacionArticulo | null;
}

export interface PaginaMisPublicaciones {
  items: MiPublicacion[];
  pagina: number;
  tamanoPagina: number;
  total: number;
}

export const esEstadoPublicacion = (
  valor: unknown,
): valor is EstadoPublicacion =>
  ESTADOS_PUBLICACION.some((estado) => estado === valor);
