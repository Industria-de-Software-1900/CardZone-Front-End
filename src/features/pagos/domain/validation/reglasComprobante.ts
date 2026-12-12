import type { ArchivoComprobante } from "../entities/PagoPedido";

/** Igual que ValidadorArchivoComprobante del backend. */
export const TIPOS_COMPROBANTE = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const TAMANO_MAXIMO_COMPROBANTE_MB = 5;
const TAMANO_MAXIMO_BYTES = TAMANO_MAXIMO_COMPROBANTE_MB * 1024 * 1024;

/** Devuelve el motivo por el que el archivo no sirve, o null si es válido. */
export function validarComprobante(archivo: ArchivoComprobante): string | null {
  if (
    !(TIPOS_COMPROBANTE as readonly string[]).includes(
      archivo.mimeType.toLowerCase(),
    )
  ) {
    return "Formato no permitido. Usa una imagen JPG, PNG o WebP, o un PDF.";
  }
  if (
    archivo.tamanoBytes !== null &&
    archivo.tamanoBytes > TAMANO_MAXIMO_BYTES
  ) {
    return `El archivo no puede superar los ${TAMANO_MAXIMO_COMPROBANTE_MB} MB.`;
  }
  return null;
}
