// src/components/landing/MissionVision.tsx
import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  useWindowDimensions,
  ImageSourcePropType,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Asset } from "expo-asset";
import {
  useFonts,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold,
} from "@expo-google-fonts/space-grotesk";
import { InstrumentSerif_400Regular_Italic } from "@expo-google-fonts/instrument-serif";

const C = {
  bg: "#070A12",
  white: "#FFFFFF",
  cyan: "#22D3EE",
  text: "rgba(255,255,255,0.92)",
};
const F = {
  display: "SpaceGrotesk_700Bold",
  body: "SpaceGrotesk_500Medium",
  serif: "InstrumentSerif_400Regular_Italic",
};

const MISION =
  "Facilitar e impulsar el intercambio en la cultura geek mediante un marketplace transparente, intuitivo y confiable. Conectamos a coleccionistas con piezas únicas a precios justos, simplificando la compra, venta y descubrimiento de artículos de colección mientras potenciamos la pasión compartida.";
const VISION =
  "Ser el ecosistema de referencia para la comunidad coleccionista geek: un espacio donde las conexiones humanas, el descubrimiento de piezas extraordinarias y el aprendizaje compartido transforman el coleccionismo en una cultura viva, inclusiva y duradera.";

type Props = {
  /** Foto de fondo (cartas sobre mesa con luz neón). Ej: require('../../../assets/mision-vision-bg.jpg') */
  background?: ImageSourcePropType;
};

export default function MissionVision({ background }: Props) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 860;
  const isMobile = width < 640;

  const [loaded] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
    InstrumentSerif_400Regular_Italic,
  });
  if (!loaded) return null;

  const pad = isDesktop ? 64 : isMobile ? 20 : 40;
  const titleSize = isDesktop ? 44 : isMobile ? 34 : 40;

  // Proporción original de la imagen (ancho / alto). Fallback: 711x403 del diseño.
  let ratio = 711 / 403;
  try {
    if (typeof background === "number") {
      const a = Asset.fromModule(background);
      if (a.width && a.height) ratio = a.width / a.height;
    } else if (
      background &&
      !Array.isArray(background) &&
      (background as { width: number; height: number }).width &&
      (background as { width: number; height: number }).height
    ) {
      ratio =
        (background as { width: number; height: number }).width /
        (background as { width: number; height: number }).height;
    }
  } catch {
    // se queda con el fallback 711/403
  }

  // En escritorio/tablet la sección conserva la forma de la imagen.
  // En móvil el texto va apilado y necesita más alto, así que crece con el contenido.
  const keepRatio = width >= 640;

  const content = (
    <>
      {background ? (
        <Image
          source={background}
          resizeMode="cover"
          style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
        />
      ) : null}
      {/* Oscurece la foto para que el texto se lea */}
      <LinearGradient
        colors={[
          "rgba(7,10,18,0.55)",
          "rgba(7,10,18,0.35)",
          "rgba(7,10,18,0.7)",
        ]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View
        style={[
          keepRatio ? StyleSheet.absoluteFill : null,
          s.inner,
          {
            paddingHorizontal: pad,
            paddingTop: keepRatio ? Math.min(width * 0.06, 90) : 48,
            paddingBottom: keepRatio ? 24 : 48,
            flexDirection: isDesktop ? "row" : "column",
            gap: isDesktop ? 56 : 44,
          },
        ]}
      >
        <Block
          title="Misión"
          body={MISION}
          titleStyle={[
            s.titleSans,
            { fontSize: titleSize, lineHeight: titleSize * 1.2 },
          ]}
          isDesktop={isDesktop}
          isMobile={isMobile}
        />
        <Block
          title="Visión"
          body={VISION}
          titleStyle={[
            s.titleSerif,
            { fontSize: titleSize * 1.1, lineHeight: titleSize * 1.3 },
          ]}
          isDesktop={isDesktop}
          isMobile={isMobile}
        />
      </View>
    </>
  );

  const rootStyle = [s.root, keepRatio ? { aspectRatio: ratio } : null];

  return background ? (
    <View style={rootStyle}>{content}</View>
  ) : (
    // Fallback si todavía no tienes la imagen
    <LinearGradient
      colors={["#0B1030", "#0E3A5C", "#1B1160"]}
      style={rootStyle}
    >
      {content}
    </LinearGradient>
  );
}

function Block({
  title,
  body,
  titleStyle,
  isDesktop,
  isMobile,
}: {
  title: string;
  body: string;
  titleStyle: any;
  isDesktop: boolean;
  isMobile: boolean;
}) {
  return (
    <View style={{ flex: isDesktop ? 1 : undefined }}>
      <Text
        style={[
          titleStyle,
          {
            textAlign: isMobile ? "left" : "center",
            marginBottom: isDesktop ? 28 : 16,
          },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          s.body,
          { fontSize: isMobile ? 15 : 16, lineHeight: isMobile ? 24 : 26 },
        ]}
      >
        {body}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: "100%", backgroundColor: C.bg, overflow: "hidden" },
  inner: { width: "100%", maxWidth: 1280, alignSelf: "center" },
  titleSans: { fontFamily: F.body, color: C.white, letterSpacing: -1.2 },
  titleSerif: { fontFamily: F.serif, color: C.cyan },
  body: {
    fontFamily: F.body,
    color: C.text,
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
});
