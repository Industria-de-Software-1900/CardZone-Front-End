import type { CatalogosBusqueda } from "../entities/CatalogosBusqueda";
import { SIN_FILTROS, type OpcionesFiltro } from "../entities/FiltrosBusqueda";
import { formatearLempiras } from "../../../../core/format/moneda";

export type ClaveFiltro =
  | "categoria"
  | "juego"
  | "plataforma"
  | "condicion"
  | "precio"
  | "ciudad"
  | "soloVerificados";

export interface FiltroActivo {
  clave: ClaveFiltro;
  etiqueta: string;
}

function nombreDe(
  lista: readonly { id: number; nombre: string }[] | undefined,
  id: number,
  porDefecto: string,
): string {
  return lista?.find((o) => o.id === id)?.nombre ?? porDefecto;
}

function etiquetaPrecio(min: number | null, max: number | null): string {
  if (min !== null && max !== null) {
    return `${formatearLempiras(min)} – ${formatearLempiras(max)}`;
  }
  return min !== null
    ? `Desde ${formatearLempiras(min)}`
    : `Hasta ${formatearLempiras(max ?? 0)}`;
}

/** Lista de filtros activos (el orden no cuenta) para mostrarlos como chips quitables. */
export function describirFiltrosActivos(
  filtros: OpcionesFiltro,
  catalogos?: CatalogosBusqueda,
): FiltroActivo[] {
  const activos: FiltroActivo[] = [];
  if (filtros.categoria !== null) {
    activos.push({
      clave: "categoria",
      etiqueta: nombreDe(catalogos?.categorias, filtros.categoria, "Categoría"),
    });
  }
  if (filtros.juego !== null) {
    activos.push({
      clave: "juego",
      etiqueta: nombreDe(catalogos?.juegos, filtros.juego, "Juego"),
    });
  }
  if (filtros.plataforma !== null) {
    activos.push({
      clave: "plataforma",
      etiqueta: nombreDe(catalogos?.plataformas, filtros.plataforma, "Consola"),
    });
  }
  if (filtros.condicion !== null) {
    const nombre = catalogos?.condiciones.find(
      (c) => c.codigo === filtros.condicion,
    )?.nombre;
    activos.push({
      clave: "condicion",
      etiqueta: `Condición: ${nombre ?? filtros.condicion}`,
    });
  }
  if (filtros.precioMin !== null || filtros.precioMax !== null) {
    activos.push({
      clave: "precio",
      etiqueta: etiquetaPrecio(filtros.precioMin, filtros.precioMax),
    });
  }
  if (filtros.ciudad !== null) {
    activos.push({ clave: "ciudad", etiqueta: filtros.ciudad });
  }
  if (filtros.soloVerificados) {
    activos.push({ clave: "soloVerificados", etiqueta: "Solo verificados" });
  }
  return activos;
}

/** Quita un filtro y conserva el resto. */
export function quitarFiltro(
  filtros: OpcionesFiltro,
  clave: ClaveFiltro,
): OpcionesFiltro {
  switch (clave) {
    case "precio":
      return { ...filtros, precioMin: null, precioMax: null };
    case "soloVerificados":
      return { ...filtros, soloVerificados: false };
    default:
      return { ...filtros, [clave]: SIN_FILTROS[clave] };
  }
}
