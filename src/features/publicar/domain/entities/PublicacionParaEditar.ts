import type { BorradorPublicacion } from "./BorradorPublicacion";

/** Anuncio que se está editando: el backend no permite cambiarle la categoría. */
export interface EdicionEnCurso {
  id: string;
  categoriaId: number;
}

/** Anuncio existente ya convertido en el borrador de los 3 pasos. */
export interface PublicacionParaEditar {
  edicion: EdicionEnCurso;
  borrador: BorradorPublicacion;
}
