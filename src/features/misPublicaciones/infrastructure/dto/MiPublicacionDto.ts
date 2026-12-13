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
  /** HU-04.2: `{ estado, motivo }`; null si nunca se pidió. */
  verificacion?: unknown;
  estadoVerificacion?: unknown;
}

export interface PaginaMisPublicacionesDto {
  items?: unknown;
  pagina?: unknown;
  tamanoPagina?: unknown;
  total?: unknown;
}
