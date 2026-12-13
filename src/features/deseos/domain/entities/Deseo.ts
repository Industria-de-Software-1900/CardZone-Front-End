/** Publicación guardada en la lista de deseos (`GET /api/v1/deseos`). */
export interface Deseo {
  publicacionId: string;
  titulo: string;
  precio: number | null;
  modalidad: string;
  estado: string;
  /** false si el anuncio ya no está activo (vendido, pausado…): se conserva en la lista. */
  disponible: boolean;
  fotoUrl: string | null;
  agregadoEn: string;
}

export interface PaginaDeseos {
  items: Deseo[];
  pagina: number;
  total: number;
}
