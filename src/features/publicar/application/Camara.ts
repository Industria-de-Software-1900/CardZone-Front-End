import type { Result } from "../../../core/result/Result";
import type { ArchivoFoto } from "../domain/entities/FotoPublicacion";

export type CamaraFallo = "sin-permiso" | "no-disponible";

/**
 * Puerto de captura de fotos (equivale a ICamara): la presentación no depende de
 * expo-image-picker ni del navegador. Devuelve `null` si el usuario cancela.
 */
export interface Camara {
  /** Indica si el dispositivo puede abrir la cámara (en web se usa el selector de archivos). */
  readonly puedeTomarFoto: boolean;
  tomarFoto(): Promise<Result<ArchivoFoto | null, CamaraFallo>>;
  /** Galería en móvil; selector de archivos en web. */
  elegirImagen(): Promise<Result<ArchivoFoto | null, CamaraFallo>>;
}
