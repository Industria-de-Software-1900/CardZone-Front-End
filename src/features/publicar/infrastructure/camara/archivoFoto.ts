import type { ArchivoFoto } from "../../domain/entities/FotoPublicacion";

const MIME_POR_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
  gif: "image/gif",
};

const EXTENSION_POR_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Deduce el tipo MIME a partir de la extensión de un nombre o URI. */
export function inferirMimeType(nombreOUri: string): string | null {
  const limpio = nombreOUri.split(/[?#]/)[0] ?? "";
  const extension = limpio.split(".").pop()?.toLowerCase();
  return (extension && MIME_POR_EXTENSION[extension]) || null;
}

interface DatosImagen {
  uri: string;
  nombre?: string | null;
  mimeType?: string | null;
  tamanoBytes?: number | null;
  archivoWeb?: Blob;
}

/**
 * Normaliza lo que entregan la cámara, la galería o el navegador a un ArchivoFoto.
 * Completa nombre y tipo cuando la plataforma no los informa (frecuente en Android).
 */
export function crearArchivoFoto(datos: DatosImagen): ArchivoFoto {
  const mimeType =
    datos.mimeType ||
    (datos.nombre ? inferirMimeType(datos.nombre) : null) ||
    inferirMimeType(datos.uri) ||
    "image/jpeg";

  const nombre =
    datos.nombre ||
    `foto-${Date.now()}.${EXTENSION_POR_MIME[mimeType] ?? "jpg"}`;

  return {
    uri: datos.uri,
    nombre,
    mimeType,
    tamanoBytes: datos.tamanoBytes ?? datos.archivoWeb?.size ?? null,
    ...(datos.archivoWeb ? { archivoWeb: datos.archivoWeb } : {}),
  };
}

/** Convierte un File del navegador (arrastrar y soltar) en un ArchivoFoto con vista previa. */
export function crearArchivoFotoDesdeFile(file: File): ArchivoFoto {
  return crearArchivoFoto({
    uri: URL.createObjectURL(file),
    nombre: file.name,
    mimeType: file.type,
    tamanoBytes: file.size,
    archivoWeb: file,
  });
}
