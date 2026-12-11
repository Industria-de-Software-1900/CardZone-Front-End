import { formatearLempiras } from "../../../core/format/moneda";
import type {
  FiltroQuitable,
  FiltrosBusqueda,
} from "../domain/entities/FiltrosBusqueda";
import type { OpcionesFiltro } from "../domain/entities/OpcionesFiltro";

export interface ChipFiltro {
  id: string;
  etiqueta: string;
  /** Filtros que se quitan al tocar la ✕. */
  quita: FiltroQuitable[];
}

const nombre = (lista: { id: string; etiqueta: string }[], id: string) =>
  lista.find((o) => o.id === id)?.etiqueta ?? id;

/** Filtros activos como chips (la búsqueda de texto va en su propio campo). */
export function chipsDeFiltros(
  f: FiltrosBusqueda,
  opciones: OpcionesFiltro,
): ChipFiltro[] {
  const chips: ChipFiltro[] = [];
  if (f.categoria)
    chips.push({
      id: "categoria",
      etiqueta: nombre(opciones.categorias, f.categoria),
      quita: ["categoria"],
    });
  if (f.juego)
    chips.push({
      id: "juego",
      etiqueta: nombre(opciones.juegos, f.juego),
      quita: ["juego"],
    });
  if (f.plataforma)
    chips.push({
      id: "plataforma",
      etiqueta: nombre(opciones.plataformas, f.plataforma),
      quita: ["plataforma"],
    });
  if (f.condicion)
    chips.push({
      id: "condicion",
      etiqueta: `Condición: ${f.condicion}`,
      quita: ["condicion"],
    });
  if (f.precioMin !== null || f.precioMax !== null) {
    const etiqueta =
      f.precioMin !== null && f.precioMax !== null
        ? `${formatearLempiras(f.precioMin)} – ${formatearLempiras(f.precioMax)}`
        : f.precioMin !== null
          ? `Desde ${formatearLempiras(f.precioMin)}`
          : `Hasta ${formatearLempiras(f.precioMax!)}`;
    chips.push({ id: "precio", etiqueta, quita: ["precioMin", "precioMax"] });
  }
  if (f.ciudad)
    chips.push({ id: "ciudad", etiqueta: f.ciudad, quita: ["ciudad"] });
  if (f.soloVerificados)
    chips.push({
      id: "verificados",
      etiqueta: "Solo verificados",
      quita: ["soloVerificados"],
    });
  return chips;
}
