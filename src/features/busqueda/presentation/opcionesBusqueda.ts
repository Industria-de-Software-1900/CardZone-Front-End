import type { OpcionSelect } from "../../../components/SelectField";
import {
  ORDENES_BUSQUEDA,
  type OrdenBusqueda,
} from "../domain/entities/FiltrosBusqueda";
import type { CatalogosBusqueda } from "../domain/entities/CatalogosBusqueda";

export const ETIQUETA_ORDEN: Record<OrdenBusqueda, string> = {
  relevancia: "Relevancia",
  precio_asc: "Precio: menor a mayor",
  precio_desc: "Precio: mayor a menor",
  fecha: "Más recientes",
  reputacion: "Mejor reputación",
};

export const OPCIONES_ORDEN: readonly OpcionSelect[] = ORDENES_BUSQUEDA.map(
  (id) => ({ id, etiqueta: ETIQUETA_ORDEN[id] }),
);

export const ordenDeId = (id: string): OrdenBusqueda | undefined =>
  ORDENES_BUSQUEDA.find((o) => o === id);

/** Id reservado de la opción «Todas», que equivale a no filtrar. */
export const ID_TODAS = "";
const TODAS: OpcionSelect = { id: ID_TODAS, etiqueta: "Todas" };

export const aIdNumerico = (id: string): number | null =>
  id === ID_TODAS ? null : Number(id);

export function opcionesDe(
  items: readonly { id: number; nombre: string }[],
): OpcionSelect[] {
  return [
    TODAS,
    ...items.map((i) => ({ id: String(i.id), etiqueta: i.nombre })),
  ];
}

export const opcionesCondicion = (
  catalogos: CatalogosBusqueda,
): OpcionSelect[] => [
  TODAS,
  ...catalogos.condiciones.map((c) => ({ id: c.codigo, etiqueta: c.nombre })),
];

export const opcionesCiudad = (
  catalogos: CatalogosBusqueda,
): OpcionSelect[] => [
  TODAS,
  ...catalogos.ciudades.map((c) => ({ id: c, etiqueta: c })),
];

/** Qué selectores de catálogo aplican según el tipo de la categoría elegida. */
export function camposPorTipo(tipo: string | undefined): {
  juego: boolean;
  plataforma: boolean;
} {
  if (tipo === "Carta") return { juego: true, plataforma: false };
  if (tipo === "Videojuego") return { juego: false, plataforma: true };
  if (tipo === undefined) return { juego: true, plataforma: true };
  return { juego: false, plataforma: false };
}
