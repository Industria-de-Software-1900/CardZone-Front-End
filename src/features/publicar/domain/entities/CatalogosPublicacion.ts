export type CategoriaArticulo = "carta" | "videojuego";

export interface OpcionCatalogo {
  id: string;
  etiqueta: string;
  descripcion?: string;
}

export interface CatalogosPublicacion {
  juegos: OpcionCatalogo[];
  idiomas: OpcionCatalogo[];
  condiciones: OpcionCatalogo[];
  plataformas: OpcionCatalogo[];
  regiones: OpcionCatalogo[];
  contenidos: OpcionCatalogo[];
}
