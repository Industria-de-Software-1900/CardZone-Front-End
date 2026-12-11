import type { TipoCategoria } from "./Publicacion";

export interface Opcion {
  id: string;
  etiqueta: string;
}

export interface CategoriaFiltro extends Opcion {
  tipo: TipoCategoria | null;
}

/** Opciones del panel de filtros (GET /api/v1/catalogos). */
export interface OpcionesFiltro {
  categorias: CategoriaFiltro[];
  juegos: Opcion[];
  plataformas: Opcion[];
  condiciones: Record<TipoCategoria, Opcion[]>;
}

export const OPCIONES_FILTRO_VACIAS: OpcionesFiltro = {
  categorias: [],
  juegos: [],
  plataformas: [],
  condiciones: { carta: [], videojuego: [] },
};

export function tipoDeCategoria(
  opciones: OpcionesFiltro,
  categoriaId: string | null,
): TipoCategoria | null {
  return opciones.categorias.find((c) => c.id === categoriaId)?.tipo ?? null;
}

/** Id de la primera categoría de un tipo (para "Ver todo" desde la portada). */
export function categoriaDeTipo(
  opciones: OpcionesFiltro,
  tipo: TipoCategoria,
): string | null {
  return opciones.categorias.find((c) => c.tipo === tipo)?.id ?? null;
}
