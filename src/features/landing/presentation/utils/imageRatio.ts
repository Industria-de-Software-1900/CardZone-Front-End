import { Asset } from "expo-asset";
import type { ImageSourcePropType } from "react-native";

interface ImageWithDimensions {
  width: number;
  height: number;
}

function hasDimensions(
  source: ImageSourcePropType,
): source is ImageWithDimensions {
  if (typeof source !== "object" || source === null || Array.isArray(source)) {
    return false;
  }
  const candidate = source as Partial<ImageWithDimensions>;
  return (
    typeof candidate.width === "number" &&
    candidate.width > 0 &&
    typeof candidate.height === "number" &&
    candidate.height > 0
  );
}

/**
 * Obtiene la relación de aspecto (ancho/alto) de una imagen estática o remota.
 * Si no puede determinarse de forma síncrona, retorna el valor `fallback`.
 */
export function resolveImageAspectRatio(
  source: ImageSourcePropType | undefined,
  fallback: number,
): number {
  if (!source) return fallback;

  try {
    if (typeof source === "number") {
      const asset = Asset.fromModule(source);
      if (asset.width && asset.height) {
        return asset.width / asset.height;
      }
    } else if (hasDimensions(source)) {
      return source.width / source.height;
    }
  } catch {
    // Fallback seguro si Asset.fromModule no puede resolver en entorno de test/web
  }

  return fallback;
}

