import type { Result } from "../../../../core/result/Result";
import type { ArchivoFoto } from "../entities/FotoPublicacion";

/**
 * - red: no hubo respuesta del servidor.
 * - rechazada: el servidor rechazó la imagen (formato, tamaño o contenido).
 * - servidor: cualquier otra respuesta inesperada.
 */
export type SubidaFotoFallo =
  | { tipo: "red" }
  | { tipo: "rechazada"; mensaje: string }
  | { tipo: "servidor" };

/**
 * Puerto para subir una foto de publicación (DIP).
 * Devuelve la URL pública que luego se envía en `Fotos[].Url` al crear la publicación.
 */
export interface FotoPublicacionRepository {
  subir(archivo: ArchivoFoto): Promise<Result<string, SubidaFotoFallo>>;
}
