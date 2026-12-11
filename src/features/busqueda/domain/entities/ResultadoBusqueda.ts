export interface VendedorBusqueda {
  id: string;
  nombreUsuario: string;
  /** Calificación promedio; `null` si el vendedor aún no tiene reseñas. */
  promedio: number | null;
  identidadVerificada: boolean;
}

export interface ResultadoBusqueda {
  id: string;
  titulo: string;
  /** `null` en anuncios solo de trade. */
  precio: number | null;
  modalidad: string;
  condicionDeclarada: string;
  condicionVerificada: string | null;
  ciudad: string;
  fotoPrincipal: string | null;
  creadoEn: string;
  vendedor: VendedorBusqueda;
}

export interface PaginaResultados {
  items: ResultadoBusqueda[];
  pagina: number;
  tamanoPagina: number;
  total: number;
}
