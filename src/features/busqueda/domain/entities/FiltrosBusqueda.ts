export const TAMANO_PAGINA_BUSQUEDA = 20;

/**
 * Parámetros de la búsqueda. Hoy solo hay texto y paginación; los filtros
 * (juego, plataforma, condición, ciudad, precio) se agregan aquí en la segunda entrega.
 */
export interface FiltrosBusqueda {
  texto: string;
  pagina: number;
  tamano: number;
}

export const crearFiltrosBusqueda = (
  texto: string,
  pagina = 1,
): FiltrosBusqueda => ({ texto, pagina, tamano: TAMANO_PAGINA_BUSQUEDA });
