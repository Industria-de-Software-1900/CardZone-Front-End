/** Página de resultados (PaginadoResponse del backend). */
export interface Pagina<T> {
  items: T[];
  pagina: number;
  tamanoPagina: number;
  total: number;
}

export const hayMasPaginas = (p: Pagina<unknown>): boolean =>
  p.pagina * p.tamanoPagina < p.total;
