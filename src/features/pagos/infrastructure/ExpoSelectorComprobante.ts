import * as DocumentPicker from "expo-document-picker";
import { fail, ok } from "../../../core/result/Result";
import type { Camara } from "../../publicar/application/Camara";
import type {
  Seleccion,
  SelectorComprobante,
} from "../application/SelectorComprobante";

/**
 * Fotos: reutiliza la Camara de publicar (cámara/galería en móvil, selector en web).
 * PDF: expo-document-picker.
 */
export class ExpoSelectorComprobante implements SelectorComprobante {
  constructor(private readonly camara: Camara) {}

  get puedeTomarFoto() {
    return this.camara.puedeTomarFoto;
  }

  tomarFoto(): Seleccion {
    return this.camara.tomarFoto();
  }

  elegirImagen(): Seleccion {
    return this.camara.elegirImagen();
  }

  async elegirPdf(): Seleccion {
    try {
      const r = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
        multiple: false,
        base64: false,
      });
      const asset = r.canceled ? undefined : r.assets[0];
      if (!asset) return ok(null);
      return ok({
        uri: asset.uri,
        nombre: asset.name || "comprobante.pdf",
        mimeType: asset.mimeType || "application/pdf",
        tamanoBytes: asset.size ?? asset.file?.size ?? null,
        ...(asset.file ? { archivoWeb: asset.file } : {}),
      });
    } catch {
      return fail("no-disponible");
    }
  }
}
