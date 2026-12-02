import React, { useState } from "react";
import {
  Image,
  type ImageLoadEvent,
  type ImageResizeMode,
  type ImageSourcePropType,
  type StyleProp,
  View,
  type ViewStyle,
} from "react-native";
import { resolveImageAspectRatio } from "../utils/imageRatio";

interface AspectImageProps {
  source?: ImageSourcePropType;
  fallbackRatio: number;
  resizeMode?: ImageResizeMode;
  style?: StyleProp<ViewStyle>;
  fallback?: React.ReactNode;
}

/**
 * Contenedor de imagen que preserva automáticamente su relación de aspecto real
 * sin recortes ni deformaciones, mostrando un fallback cuando no hay imagen.
 */
export function AspectImage({
  source,
  fallbackRatio,
  resizeMode = "contain",
  style,
  fallback,
}: AspectImageProps) {
  const [ratio, setRatio] = useState(() =>
    resolveImageAspectRatio(source, fallbackRatio),
  );

  const handleLoad = (event: ImageLoadEvent) => {
    const src = event.nativeEvent?.source;
    if (src?.width && src?.height) {
      setRatio(src.width / src.height);
    }
  };

  return (
    <View style={[{ width: "100%", aspectRatio: ratio }, style]}>
      {source ? (
        <Image
          source={source}
          resizeMode={resizeMode}
          style={{ width: "100%", height: "100%" }}
          onLoad={handleLoad}
        />
      ) : (
        (fallback ?? null)
      )}
    </View>
  );
}

