/** Archivo local listo para multipart (foto, comprobante...). */
export interface ArchivoLocal {
  uri: string;
  nombre: string;
  mimeType: string;
  archivoWeb?: Blob;
}

/** FormData con un archivo: en web el File; en React Native `{ uri, name, type }`. */
export function formularioConArchivo(
  campo: string,
  archivo: ArchivoLocal,
): FormData {
  const formulario = new FormData();
  if (archivo.archivoWeb) {
    formulario.append(campo, archivo.archivoWeb, archivo.nombre);
  } else {
    // React Native lee el archivo del disco a partir de la uri.
    formulario.append(campo, {
      uri: archivo.uri,
      name: archivo.nombre,
      type: archivo.mimeType,
    } as unknown as Blob);
  }
  return formulario;
}
