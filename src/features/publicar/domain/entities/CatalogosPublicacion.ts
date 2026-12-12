export type CategoriaArticulo = "carta" | "videojuego";

export interface OpcionCatalogo {
  id: string;
  etiqueta: string;
  descripcion?: string;
  /** Solo condiciones: foto de ejemplo de la guía (HU-04.1). */
  fotoUrl?: string;
}

/** Categoría del backend (`tipo`: `Carta`, `Videojuego` u `Otro`). */
export interface CategoriaCatalogo {
  id: number;
  codigo: string;
  tipo: string;
  orden: number;
}

export interface CatalogosPublicacion {
  categorias: CategoriaCatalogo[];
  juegos: OpcionCatalogo[];
  idiomas: OpcionCatalogo[];
  /** Guía de condiciones por tipo de categoría; el `id` es el código del backend (`NM`, `CIB`…). */
  condicionesCarta: OpcionCatalogo[];
  condicionesVideojuego: OpcionCatalogo[];
  plataformas: OpcionCatalogo[];
  regiones: OpcionCatalogo[];
  contenidos: OpcionCatalogo[];
}
