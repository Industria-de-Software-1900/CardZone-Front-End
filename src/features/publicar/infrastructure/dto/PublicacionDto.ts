/** Cuerpo de `POST /api/v1/publicaciones` (CrearPublicacionRequest). */
export interface CrearPublicacionDto {
  titulo: string;
  descripcion: string;
  categoriaId: number;
  condicionDeclarada: string;
  detalleTcg?: {
    juegoId: number;
    setEdicion: string;
    idioma: string;
    graduada: boolean;
  };
  detalleVideojuego?: {
    plataformaId: number;
    region: string;
    contenidoCaja: string;
  };
  fotos: { url: string; orden: number; esReverso: boolean }[];
  precio: number | null;
  modalidad: string;
  metodosPago: string[];
  tipoEntrega: string[];
  costoEnvio: number;
  ciudad: string;
}

export interface CrearPublicacionRespuestaDto {
  id: string;
}
