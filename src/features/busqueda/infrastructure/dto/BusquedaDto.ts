export interface VendedorBusquedaDto {
  id?: string;
  nombreUsuario?: string | null;
  promedioVendedor?: number | null;
  identidadVerificada?: boolean;
}

export interface ResultadoBusquedaDto {
  id?: string;
  titulo?: string | null;
  precio?: number | null;
  modalidad?: string | null;
  condicionDeclarada?: string | null;
  condicionVerificada?: string | null;
  ciudad?: string | null;
  fotoPrincipal?: string | null;
  creadoEn?: string;
  vendedor?: VendedorBusquedaDto | null;
}

export interface PaginaResultadosDto {
  items?: ResultadoBusquedaDto[] | null;
  pagina?: number;
  tamanoPagina?: number;
  total?: number;
}
