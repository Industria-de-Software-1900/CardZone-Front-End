/** `GET /api/v1/publicaciones/mias` → `PaginadoResponse<MiPublicacionResumenDto>`. */
export interface MiPublicacionResumenDto {
  id?: unknown;
  titulo?: unknown;
  precio?: unknown;
  modalidad?: unknown;
  estado?: unknown;
  condicionDeclarada?: unknown;
  fotoPrincipal?: unknown;
  vistas?: unknown;
  creadoEn?: unknown;
  actualizadoEn?: unknown;
}

export interface PaginaMisPublicacionesDto {
  items?: unknown;
  pagina?: unknown;
  tamanoPagina?: unknown;
  total?: unknown;
}
