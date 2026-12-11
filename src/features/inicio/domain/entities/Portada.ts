export interface CategoriaPortada {
  id: number;
  nombre: string;
}

export interface AnuncioPortada {
  id: string;
  titulo: string;
  /** `null` en anuncios solo de trade. */
  precio: number | null;
  /** Código de condición: la verificada si existe, si no la declarada. */
  condicion: string;
  ciudad: string;
  fotoPrincipal: string | null;
  vendedorVerificado: boolean;
}

/** Una fila de la portada. `fallo` indica que sus anuncios no se pudieron cargar. */
export interface SeccionPortada {
  categoria: CategoriaPortada;
  anuncios: AnuncioPortada[];
  fallo: boolean;
}

/** Cuántos anuncios recientes trae cada carrusel. */
export const ANUNCIOS_POR_SECCION = 10;
