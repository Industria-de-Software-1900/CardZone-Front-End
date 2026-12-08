// src/components/landing/SellSection.tsx
import React, { useState } from "react";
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
import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  useFonts,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold,
} from "@expo-google-fonts/space-grotesk";
import { InstrumentSerif_400Regular_Italic } from "@expo-google-fonts/instrument-serif";

const C = {
  bg: "#0A0E17",
  white: "#FFFFFF",
  cyan: "#22D3EE",
  text: "#9AA3B8",
};
const F = {
  display: "SpaceGrotesk_700Bold",
  body: "SpaceGrotesk_500Medium",
  serif: "InstrumentSerif_400Regular_Italic",
};

function getRatio(src: ImageSourcePropType | undefined, fallback: number) {
  try {
    if (typeof src === "number") {
      const a = Asset.fromModule(src);
      if (a.width && a.height) return a.width / a.height;
    } else if (
      src &&
      !Array.isArray(src) &&
      (src as { width: number; height: number }).width &&
      (src as { width: number; height: number }).height
    ) {
      return (
        (src as { width: number; height: number }).width /
        (src as { width: number; height: number }).height
      );
    }
  } catch {
    // usa el fallback
  }
  return fallback;
}

/** Imagen que toma la proporción real del archivo, sin recortes */
function AutoImage({
  source,
  fallbackRatio,
}: {
  source?: ImageSourcePropType;
  fallbackRatio: number;
}) {
  const [ratio, setRatio] = useState(getRatio(source, fallbackRatio));
  return (
    <View style={{ width: "100%", aspectRatio: ratio }}>
      {source ? (
        <Image
          source={source}
          resizeMode="contain"
          style={{ width: "100%", height: "100%" }}
          onLoad={(e) => {
            const src = (e.nativeEvent as any)?.source;
            if (src?.width && src?.height) setRatio(src.width / src.height);
          }}
        />
      ) : (
        <LinearGradient colors={["#0B1030", "#1B1160"]} style={s.fallback}>
          <MaterialCommunityIcons
            name="storefront-outline"
            size={96}
            color="#7FC4FF"
          />
        </LinearGradient>
      )}
    </View>
  );
}

type Props = {
  /** Ilustración de la tienda neón. Ej: require('../../../assets/vende-tienda.png') */
  image?: ImageSourcePropType;
};

export default function SellSection({ image }: Props) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;
  const isMobile = width < 640;

  const [loaded] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
    InstrumentSerif_400Regular_Italic,
  });
  if (!loaded) return null;

  const pad = isDesktop ? 64 : isMobile ? 20 : 40;
  const title = isDesktop ? Math.min(72, width * 0.045) : isMobile ? 34 : 48;
  const bodySize = isDesktop ? 22 : isMobile ? 16 : 19;

  const heading = (
    <View style={{ alignSelf: "stretch" }}>
      <Text style={[s.h1, { fontSize: title, lineHeight: title * 1.1 }]}>
        ¿Vendes o tienes
      </Text>
      <Text
        style={[
          s.h1Accent,
          {
            fontSize: title * 1.1,
            lineHeight: title * 1.2,
            textAlign: isMobile ? "left" : "right",
          },
        ]}
      >
        una tienda?
      </Text>
    </View>
  );

  const paragraph = (
    <Text
      style={[
        s.body,
        {
          fontSize: bodySize,
          lineHeight: bodySize * 1.5,
          marginTop: isDesktop ? 48 : 24,
        },
      ]}
    >
      Únete a CardZone y llega a una comunidad de coleccionistas apasionados. Ya
      sea que vendas de forma ocasional o tengas una tienda física, aquí
      encontrarás las herramientas para crecer.
    </Text>
  );

  return (
    <View
      style={[
        s.root,
        { paddingHorizontal: pad, paddingVertical: isMobile ? 40 : 80 },
      ]}
    >
      {isDesktop ? (
        <View
          style={[
            s.inner,
            { flexDirection: "row", alignItems: "center", gap: 56 },
          ]}
        >
          <View style={{ flex: 1.1 }}>
            <AutoImage source={image} fallbackRatio={0.98} />
          </View>
          <View style={{ flex: 1 }}>
            {heading}
            {paragraph}
          </View>
        </View>
      ) : (
        <View style={[s.inner, { gap: 24 }]}>
          {heading}
          <View style={{ width: "100%", maxWidth: 560, alignSelf: "center" }}>
            <AutoImage source={image} fallbackRatio={0.98} />
          </View>
          {paragraph}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: "100%", backgroundColor: C.bg },
  inner: { width: "100%", maxWidth: 1280, alignSelf: "center" },

  h1: { fontFamily: F.display, color: C.white, letterSpacing: -2.4 },
  h1Accent: { fontFamily: F.serif, color: C.cyan },
  body: { fontFamily: F.body, color: C.text },

  fallback: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
});
