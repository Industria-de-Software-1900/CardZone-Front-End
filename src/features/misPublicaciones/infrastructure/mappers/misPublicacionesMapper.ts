import { aVerificacionArticulo } from "../../../../core/verificacion/estadoVerificacion";
import {
  esEstadoPublicacion,
  type MiPublicacion,
  type PaginaMisPublicaciones,
} from "../../domain/entities/MiPublicacion";
import type {
  MiPublicacionResumenDto,
  PaginaMisPublicacionesDto,
} from "../dto/MiPublicacionDto";

function comoObjeto<T extends object>(valor: unknown): T | null {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor)
    ? (valor as T)
    : null;
}

const texto = (valor: unknown): string =>
  typeof valor === "string" ? valor : "";
const numero = (valor: unknown, porDefecto: number): number =>
  typeof valor === "number" && Number.isFinite(valor) ? valor : porDefecto;

/**
 * Un estado desconocido se trata como «Oculta»: se muestra, pero sin acciones,
 * que es lo más seguro si el backend agrega estados nuevos.
 */
export function aMiPublicacion(dto: unknown): MiPublicacion | null {
  const d = comoObjeto<MiPublicacionResumenDto>(dto);
  if (!d || typeof d.id !== "string" || d.id === "") return null;
  return {
    id: d.id,
    titulo: texto(d.titulo),
    precio: typeof d.precio === "number" ? d.precio : null,
    modalidad: texto(d.modalidad),
    estado: esEstadoPublicacion(d.estado) ? d.estado : "Oculta",
    condicionDeclarada: texto(d.condicionDeclarada),
    fotoPrincipal:
      typeof d.fotoPrincipal === "string" && d.fotoPrincipal !== ""
        ? d.fotoPrincipal
        : null,
    vistas: numero(d.vistas, 0),
    creadoEn: texto(d.creadoEn),
    actualizadoEn: texto(d.actualizadoEn),
    verificacion: aVerificacionArticulo(d.verificacion, d.estadoVerificacion),
  };
}

export function aPaginaMisPublicaciones(
  dto: unknown,
): PaginaMisPublicaciones | null {
  const d = comoObjeto<PaginaMisPublicacionesDto>(dto);
  if (!d || !Array.isArray(d.items)) return null;
  const items: MiPublicacion[] = [];
  for (const item of d.items) {
    const publicacion = aMiPublicacion(item);
    if (publicacion) items.push(publicacion);
  }
  return {
    items,
    pagina: numero(d.pagina, 1),
    tamanoPagina: numero(d.tamanoPagina, items.length),
    total: numero(d.total, items.length),
  };
}

/** `detail` o `title` de un `ProblemDetails`; si no hay, el texto por defecto. */
export function mensajeDeProblema(data: unknown, porDefecto: string): string {
  const objeto = comoObjeto<Record<string, unknown>>(data);
  const detalle = objeto?.detail ?? objeto?.title;
  return typeof detalle === "string" && detalle.trim() !== ""
    ? detalle
    : porDefecto;
}
