export const TAMANO_PAGINA_BUSQUEDA = 20;

/** Mismos valores que acepta `Orden` en `GET /publicaciones/buscar`. */
export type OrdenBusqueda =
  "relevancia" | "precio_asc" | "precio_desc" | "fecha" | "reputacion";

export const ORDENES_BUSQUEDA: readonly OrdenBusqueda[] = [
  "relevancia",
  "precio_asc",
  "precio_desc",
  "fecha",
  "reputacion",
];

/** Filtros del panel (todo lo que no es texto ni paginación). `null` significa «sin filtro». */
export interface OpcionesFiltro {
  categoria: number | null;
  juego: number | null;
  plataforma: number | null;
  /** Código de condición (`NM`, `LP`…). */
  condicion: string | null;
  precioMin: number | null;
  precioMax: number | null;
  ciudad: string | null;
  soloVerificados: boolean;
  orden: OrdenBusqueda;
}

export interface FiltrosBusqueda extends OpcionesFiltro {
  texto: string;
  pagina: number;
  tamano: number;
}

export const SIN_FILTROS: OpcionesFiltro = {
  categoria: null,
  juego: null,
  plataforma: null,
  condicion: null,
  precioMin: null,
  precioMax: null,
  ciudad: null,
  soloVerificados: false,
  orden: "relevancia",
};

export const crearFiltrosBusqueda = (
  texto: string,
  pagina = 1,
  opciones: OpcionesFiltro = SIN_FILTROS,
): FiltrosBusqueda => ({
  ...opciones,
  texto,
  pagina,
  tamano: TAMANO_PAGINA_BUSQUEDA,
});
