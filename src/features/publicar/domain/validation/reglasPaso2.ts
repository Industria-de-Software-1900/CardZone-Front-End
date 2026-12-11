import {
  SLOTS_FOTO,
  SLOTS_OBLIGATORIOS,
  type ArchivoFoto,
  type FotosPublicacion,
} from "../entities/FotoPublicacion";

/** Mismos límites que aplica el backend a las imágenes (JPG, PNG o WebP hasta 5 MB). */
export const TAMANO_MAXIMO_FOTO_BYTES = 5 * 1024 * 1024;
export const TIPOS_FOTO_PERMITIDOS: readonly string[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

/** Devuelve el mensaje de error si la imagen no se puede subir, o undefined si es válida. */
export function validarArchivoFoto(archivo: ArchivoFoto): string | undefined {
  if (!TIPOS_FOTO_PERMITIDOS.includes(archivo.mimeType.toLowerCase())) {
    return "Formato no permitido. Usa una imagen JPG, PNG o WebP.";
  }
  if (
    archivo.tamanoBytes !== null &&
    archivo.tamanoBytes > TAMANO_MAXIMO_FOTO_BYTES
  ) {
    return "La imagen no puede superar los 5 MB.";
  }
  return undefined;
}

/**
 * El Paso 2 está completo cuando el frente y el reverso ya están subidos
 * y ninguna foto opcional sigue subiéndose.
 */
export function esPaso2Completo(fotos: FotosPublicacion): boolean {
  const obligatoriasSubidas = SLOTS_OBLIGATORIOS.every(
    (slot) => fotos[slot].estado === "subida",
  );
  const algunaSubiendo = SLOTS_FOTO.some(
    (slot) => fotos[slot].estado === "subiendo",
  );
  return obligatoriasSubidas && !algunaSubiendo;
}
