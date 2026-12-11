export type OrdenBusqueda =
  "relevancia" | "precio_asc" | "precio_desc" | "fecha" | "reputacion";

export const ORDENES: readonly { id: OrdenBusqueda; etiqueta: string }[] = [
  { id: "relevancia", etiqueta: "Relevancia" },
  { id: "fecha", etiqueta: "Más recientes" },
  { id: "precio_asc", etiqueta: "Precio: menor a mayor" },
  { id: "precio_desc", etiqueta: "Precio: mayor a menor" },
  { id: "reputacion", etiqueta: "Mejor reputación" },
];

/** Filtros de GET /api/v1/publicaciones/buscar (ids como texto). */
export interface FiltrosBusqueda {
  q: string;
  categoria: string | null;
  juego: string | null;
  plataforma: string | null;
  condicion: string | null;
  precioMin: number | null;
  precioMax: number | null;
  ciudad: string | null;
  soloVerificados: boolean;
  orden: OrdenBusqueda;
}

/** Filtros que se muestran como chips y se pueden quitar. */
export type FiltroQuitable = Exclude<keyof FiltrosBusqueda, "orden">;

export const FILTROS_VACIOS: FiltrosBusqueda = {
  q: "",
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

/** Parámetros de ruta: en web se reflejan en la URL (?q=...&categoria=...). */
export type ParametrosBusqueda = Partial<
  Record<keyof FiltrosBusqueda, string | undefined>
>;

const texto = (v: string | undefined): string | null => {
  const limpio = v?.trim();
  return limpio ? limpio : null;
};

const numero = (v: string | undefined): number | null => {
  const n = Number(v);
  return v !== undefined && v.trim() !== "" && Number.isFinite(n) && n >= 0
    ? n
    : null;
};

const esOrden = (v: string | undefined): v is OrdenBusqueda =>
  ORDENES.some((o) => o.id === v);

export function filtrosDesdeParametros(
  p: ParametrosBusqueda | undefined,
): FiltrosBusqueda {
  if (!p) return FILTROS_VACIOS;
  return {
    q: p.q?.trim() ?? "",
    categoria: texto(p.categoria),
    juego: texto(p.juego),
    plataforma: texto(p.plataforma),
    condicion: texto(p.condicion),
    precioMin: numero(p.precioMin),
    precioMax: numero(p.precioMax),
    ciudad: texto(p.ciudad),
    soloVerificados: p.soloVerificados === "true",
    orden: esOrden(p.orden) ? p.orden : "relevancia",
  };
}

/**
 * Convierte filtros en parámetros de ruta. Las claves sin valor van como undefined
 * para que setParams las borre de la URL.
 */
export function parametrosDesdeFiltros(f: FiltrosBusqueda): ParametrosBusqueda {
  const opcional = (v: string | number | null) =>
    v === null || v === "" ? undefined : String(v);
  return {
    q: opcional(f.q.trim()),
    categoria: opcional(f.categoria),
    juego: opcional(f.juego),
    plataforma: opcional(f.plataforma),
    condicion: opcional(f.condicion),
    precioMin: opcional(f.precioMin),
    precioMax: opcional(f.precioMax),
    ciudad: opcional(f.ciudad),
    soloVerificados: f.soloVerificados ? "true" : undefined,
    orden: f.orden === "relevancia" ? undefined : f.orden,
  };
}

/** Query string para el backend (los nombres coinciden con BuscarPublicacionesQuery). */
export function aQueryBusqueda(
  f: FiltrosBusqueda,
  pagina: number,
  tamano: number,
): string {
  const params: [string, string][] = [];
  for (const [clave, valor] of Object.entries(parametrosDesdeFiltros(f))) {
    if (valor !== undefined) params.push([clave, valor]);
  }
  params.push(["pagina", String(pagina)], ["tamano", String(tamano)]);
  return params
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");
}

/** Quita un filtro; al quitar la categoría también se quitan juego y plataforma. */
export function quitarFiltro(
  f: FiltrosBusqueda,
  clave: FiltroQuitable,
): FiltrosBusqueda {
  const sin = { ...f, [clave]: FILTROS_VACIOS[clave] };
  return clave === "categoria"
    ? { ...sin, juego: null, plataforma: null, condicion: null }
    : sin;
}

export function hayFiltrosActivos(f: FiltrosBusqueda): boolean {
  return (Object.keys(FILTROS_VACIOS) as (keyof FiltrosBusqueda)[]).some(
    (k) => k !== "orden" && k !== "q" && f[k] !== FILTROS_VACIOS[k],
  );
}

/** Rango inválido si el mínimo supera al máximo. */
export function rangoPrecioValido(f: FiltrosBusqueda): boolean {
  return (
    f.precioMin === null || f.precioMax === null || f.precioMin <= f.precioMax
  );
}
