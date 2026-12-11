import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";
import { fail, ok, type Result } from "../../../../core/result/Result";
import type { Camara, CamaraFallo } from "../../application/Camara";
import type { ArchivoFoto } from "../../domain/entities/FotoPublicacion";
import { crearArchivoFoto } from "./archivoFoto";

const OPCIONES: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsEditing: false,
  allowsMultipleSelection: false,
  // Reduce el peso sin perder el detalle necesario para evaluar el estado del artículo.
  quality: 0.8,
};

/**
 * Adaptador de Camara sobre expo-image-picker.
 * - Móvil: cámara (pide permiso) o galería del sistema.
 * - Web: no hay cámara; elegirImagen abre el selector de archivos del navegador.
 */
export class ExpoCamara implements Camara {
  readonly puedeTomarFoto = Platform.OS !== "web";

  async tomarFoto(): Promise<Result<ArchivoFoto | null, CamaraFallo>> {
    if (!this.puedeTomarFoto) return fail("no-disponible");

    const permiso = await ImagePicker.requestCameraPermissionsAsync();
    if (!permiso.granted) return fail("sin-permiso");

    try {
      return ok(aArchivo(await ImagePicker.launchCameraAsync(OPCIONES)));
    } catch {
      return fail("no-disponible");
    }
  }

  async elegirImagen(): Promise<Result<ArchivoFoto | null, CamaraFallo>> {
    try {
      return ok(aArchivo(await ImagePicker.launchImageLibraryAsync(OPCIONES)));
    } catch {
      return fail("no-disponible");
    }
  }
}

function aArchivo(
  resultado: ImagePicker.ImagePickerResult,
): ArchivoFoto | null {
  const asset = resultado.canceled ? undefined : resultado.assets?.[0];
  if (!asset) return null;

  return crearArchivoFoto({
    uri: asset.uri,
    nombre: asset.fileName,
    mimeType: asset.mimeType,
    tamanoBytes: asset.fileSize,
    archivoWeb: asset.file,
  });
}
