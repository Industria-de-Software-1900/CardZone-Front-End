import type { Result } from "../../../../core/result/Result";
import type { VerificacionArticulo } from "../../../../core/verificacion/estadoVerificacion";
import type {
  PaginaSolicitudes,
  ReporteVerificacion,
  SolicitudVerificacion,
} from "../entities/SolicitudVerificacion";

export type VerificacionFallo =
  | { tipo: "sesion" | "sin-permiso" | "no-encontrada" | "red" | "servidor" }
  /** El backend rechazó la acción con un motivo (ya pendiente, anuncio inactivo…). */
  | { tipo: "rechazado"; mensaje: string };

export type ResultadoVerificacion<T> = Promise<Result<T, VerificacionFallo>>;

export interface VerificacionRepository {
  solicitar(publicacionId: string): ResultadoVerificacion<VerificacionArticulo>;
  listarPendientes(
    pagina: number,
    tamano: number,
  ): ResultadoVerificacion<PaginaSolicitudes>;
  obtener(id: string): ResultadoVerificacion<SolicitudVerificacion>;
  enviarReporte(
    id: string,
    reporte: ReporteVerificacion,
  ): ResultadoVerificacion<void>;
}
