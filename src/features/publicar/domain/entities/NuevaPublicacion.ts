import type {
  MetodoPago,
  ModalidadPublicacion,
  TipoEntrega,
} from "./DatosPaso3";

export interface FotoNuevaPublicacion {
  url: string;
  orden: number;
  esReverso: boolean;
}

export type DetalleNuevaPublicacion =
  | {
      tipo: "carta";
      juegoId: number;
      setEdicion: string;
      idioma: string;
      graduada: boolean;
    }
  | {
      tipo: "videojuego";
      plataformaId: number;
      region: string;
      contenidoCaja: string;
    };

/** Publicación lista para enviar: ya con ids numéricos y códigos del backend. */
export interface NuevaPublicacion {
  titulo: string;
  descripcion: string;
  categoriaId: number;
  condicionDeclarada: string;
  detalle: DetalleNuevaPublicacion;
  fotos: FotoNuevaPublicacion[];
  precio: number | null;
  modalidad: ModalidadPublicacion;
  metodosPago: MetodoPago[];
  tipoEntrega: TipoEntrega[];
  costoEnvio: number;
  ciudad: string;
}
