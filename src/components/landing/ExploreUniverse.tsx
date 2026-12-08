// src/components/landing/ExploreUniverse.tsx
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
import { SpaceMono_400Regular } from "@expo-google-fonts/space-mono";
import { InstrumentSerif_400Regular_Italic } from "@expo-google-fonts/instrument-serif";

const C = {
  bg: "#FFFFFF",
  ink: "#0B0F1A",
  accent: "#2AA5E6",
  line: "rgba(11,15,26,0.28)",
};
const F = {
  display: "SpaceGrotesk_700Bold",
  body: "SpaceGrotesk_500Medium",
  mono: "SpaceMono_400Regular",
  serif: "InstrumentSerif_400Regular_Italic",
};

const CAPTIONS = [
  "Encuentra tu Próxima Joya",
  "Conecta con otros coleccionistas",
  "Compra y vende",
];

type Props = {
  /** Captura del marketplace. Ej: require('../../../assets/explora-universo.png') */
  screenshot?: ImageSourcePropType;
  /** Indicador de sección (arriba a la izquierda) */
  pageLabel?: string;
};

export default function ExploreUniverse({
  screenshot,
  pageLabel = "01 / 07",
}: Props) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 860;
  const isMobile = width < 640;

  const [loaded] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
    SpaceMono_400Regular,
    InstrumentSerif_400Regular_Italic,
  });
  if (!loaded) return null;

  const pad = isDesktop ? 64 : isMobile ? 20 : 40;
  const title = isDesktop ? 48 : isMobile ? 30 : 40;

  // Proporción original de la captura (ancho / alto). Fallback: ~1.75
  let ratio = 1.75;
  try {
    if (typeof screenshot === "number") {
      const a = Asset.fromModule(screenshot);
      if (a.width && a.height) ratio = a.width / a.height;
    } else if (
      screenshot &&
      !Array.isArray(screenshot) &&
      (screenshot as { width: number; height: number }).width &&
      (screenshot as { width: number; height: number }).height
    ) {
      ratio =
        (screenshot as { width: number; height: number }).width /
        (screenshot as { width: number; height: number }).height;
    }
  } catch {
    // usa el fallback
  }

  return (
    <View
      style={[
        s.root,
        {
          paddingHorizontal: pad,
          paddingTop: isMobile ? 32 : 48,
          paddingBottom: isMobile ? 40 : 64,
        },
      ]}
    >
      <View style={s.inner}>
        {/* Cabecera */}
        <View
          style={[s.header, isMobile && { flexDirection: "column", gap: 18 }]}
        >
          <Text style={s.pager}>{pageLabel}</Text>
          <View style={{ alignItems: isMobile ? "flex-start" : "flex-end" }}>
            <Text
              style={[s.title, { fontSize: title, lineHeight: title * 1.15 }]}
            >
              Explora el Universo
            </Text>
            <Text
              style={[
                s.titleAccent,
                { fontSize: title * 1.12, lineHeight: title * 1.2 },
              ]}
            >
              CardZone
            </Text>
          </View>
        </View>

        {/* Captura */}
        <View
          style={[
            s.shot,
            { aspectRatio: ratio, marginTop: isMobile ? 24 : 36 },
          ]}
        >
          {screenshot ? (
            <Image
              source={screenshot}
              resizeMode="cover"
              style={[
                StyleSheet.absoluteFill,
                { width: "100%", height: "100%" },
              ]}
            />
          ) : (
            <LinearGradient
              colors={["#0B1020", "#111A33"]}
              style={s.placeholder}
            >
              <Text style={s.phTxt}>
                Agrega tu captura en la prop screenshot
              </Text>
            </LinearGradient>
          )}
        </View>

        {/* Pies de foto */}
        <View
          style={[
            s.captions,
            {
              flexDirection: isMobile ? "column" : "row",
              gap: isMobile ? 20 : 20,
            },
          ]}
        >
          {CAPTIONS.map((c) => (
            <View key={c} style={{ flex: isMobile ? undefined : 1 }}>
              <View style={s.rule}>
                <View style={s.ruleDot} />
              </View>
              <Text style={[s.caption, { fontSize: isMobile ? 14 : 13 }]}>
                {c}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: "100%", backgroundColor: C.bg },
  inner: { width: "100%", maxWidth: 1280, alignSelf: "center" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  pager: {
    fontFamily: F.mono,
    fontSize: 10,
    letterSpacing: 1.5,
    color: C.accent,
    marginTop: 6,
  },
  title: { fontFamily: F.display, color: C.ink, letterSpacing: -1.6 },
  titleAccent: { fontFamily: F.serif, color: C.accent },

  shot: {
    width: "100%",
    backgroundColor: "#0B1020",
    overflow: "hidden",
    borderRadius: 2,
  },
  placeholder: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  phTxt: { fontFamily: F.mono, fontSize: 11, color: "rgba(255,255,255,0.6)" },

  captions: { marginTop: 14 },
  rule: {
    height: 1,
    backgroundColor: C.line,
    justifyContent: "center",
    marginBottom: 12,
  },
  ruleDot: {
    position: "absolute",
    left: 0,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.ink,
  },
  caption: {
    fontFamily: F.display,
    color: C.ink,
    lineHeight: 18,
    maxWidth: 200,
  },
});
