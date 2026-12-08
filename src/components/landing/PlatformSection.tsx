// src/components/landing/PlatformSection.tsx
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
import { Ionicons } from "@expo/vector-icons";
import {
  useFonts,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold,
} from "@expo-google-fonts/space-grotesk";
import { InstrumentSerif_400Regular_Italic } from "@expo-google-fonts/instrument-serif";

const C = {
  bg: "#FFFFFF",
  ink: "#0B0F1A",
  accent: "#1A8FE8",
  muted: "#6F82AE",
};
const F = {
  display: "SpaceGrotesk_700Bold",
  body: "SpaceGrotesk_500Medium",
  serif: "InstrumentSerif_400Regular_Italic",
};

type IconName = React.ComponentProps<typeof Ionicons>["name"];

const FEATURES: { title: string; text: string; icon: IconName }[] = [
  {
    title: "Lista de Deseos",
    icon: "heart-outline",
    text: "Guarda tus cartas, videojuegos o artículos favoritos y mantén tu colección siempre en mente.",
  },
  {
    title: "Alerta de precios",
    icon: "notifications-outline",
    text: "Recibe notificaciones cuando los artículos de tu interés bajen de precio.",
  },
  {
    title: "Seguimiento de artículos",
    icon: "search-outline",
    text: "Mantente al tanto de tus publicaciones y de lo que estás viendo o comprando.",
  },
  {
    title: "Gestión de colecciones",
    icon: "grid-outline",
    text: "Organiza, clasifica y lleva control de todo lo que tienes en una sola plataforma.",
  },
  {
    title: "TCG",
    icon: "albums-outline",
    text: "Cartas coleccionables de tus franquicias favoritas. Desde clásicos hasta las últimas ediciones.",
  },
  {
    title: "Artículos geek",
    icon: "game-controller-outline",
    text: "Figuras, accesorios, ropa y más. Todo lo que hace única tu pasión por la cultura geek.",
  },
];

// Proporciones de tu diseño: 215x128, 297x178, 242x145
const BANNERS = [
  { title: "Videojuegos", flex: 215, ratio: 215 / 128 },
  { title: "Comunidad de coleccionistas", flex: 297, ratio: 297 / 178 },
  { title: "Cartas coleccionables", flex: 242, ratio: 242 / 145 },
];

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

type Props = {
  /** 6 imágenes circulares, en el orden: Lista de Deseos, Alerta de precios, Seguimiento, Gestión, TCG, Artículos geek */
  featureImages?: ImageSourcePropType[];
  /** 3 banners, en el orden: Videojuegos, Comunidad, Cartas coleccionables */
  banners?: ImageSourcePropType[];
  /** 'cover' llena el círculo (puede recortar); 'contain' muestra la imagen completa. Por defecto: 'cover' */
  circleFit?: "cover" | "contain";
};

export default function PlatformSection({
  featureImages = [],
  banners = [],
  circleFit = "cover",
}: Props) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;
  const isTablet = width >= 640 && width < 960;
  const isMobile = width < 640;

  const [loaded] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
    InstrumentSerif_400Regular_Italic,
  });
  if (!loaded) return null;

  const pad = isDesktop ? 64 : isMobile ? 20 : 40;
  const contentW = Math.min(width, 1280) - pad * 2;
  const bigTitle = isDesktop ? Math.min(56, width * 0.047) : isMobile ? 30 : 42;

  // Círculos: 6 en fila (escritorio), 3 (tablet), 2 (móvil)
  const cols = isDesktop ? 6 : isTablet ? 3 : 2;
  const gap = isDesktop ? 20 : 24;
  const cell = (contentW - gap * (cols - 1)) / cols;
  const circle = Math.min(isDesktop ? 170 : 150, cell);

  const bannerRow = width >= 720;

  return (
    <View
      style={[
        s.root,
        { paddingHorizontal: pad, paddingVertical: isMobile ? 40 : 72 },
      ]}
    >
      <View style={s.inner}>
        {/* ---------------- Cabecera ---------------- */}
        <View
          style={{
            alignItems: isDesktop || isTablet ? "flex-end" : "flex-start",
          }}
        >
          <Text
            style={[
              s.h1,
              {
                fontSize: bigTitle,
                lineHeight: bigTitle * 1.1,
                textAlign: isMobile ? "left" : "right",
              },
            ]}
          >
            Una Plataforma hecha para
          </Text>
          <View style={{ alignItems: "flex-start" }}>
            <Text
              style={[
                s.h1Accent,
                { fontSize: bigTitle * 1.1, lineHeight: bigTitle * 1.2 },
              ]}
            >
              Coleccionistas
            </Text>
            <Text style={[s.lead, { width: isMobile ? "100%" : 320 }]}>
              Organiza, sigue y haz crecer tu colección con herramientas
              diseñadas especialmente para ti.
            </Text>
          </View>
        </View>

        {/* ---------------- Círculos ---------------- */}
        <View style={[s.circles, { gap, marginTop: isMobile ? 32 : 64 }]}>
          {FEATURES.map((f, i) => {
            const img = featureImages[i];
            const stagger = isDesktop && i % 2 === 1 ? 26 : 0;
            return (
              <View key={f.title} style={{ width: cell, marginTop: stagger }}>
                <View
                  style={[
                    s.circle,
                    { width: circle, height: circle, borderRadius: circle / 2 },
                  ]}
                >
                  {img ? (
                    <Image
                      source={img}
                      resizeMode={circleFit}
                      style={{ width: "100%", height: "100%" }}
                    />
                  ) : (
                    <LinearGradient
                      colors={["#0B1030", "#1B1160"]}
                      style={s.circleFallback}
                    >
                      <Ionicons
                        name={f.icon}
                        size={circle * 0.32}
                        color="#7FC4FF"
                      />
                    </LinearGradient>
                  )}
                </View>
                <Text style={[s.fTitle, { maxWidth: Math.max(circle, 150) }]}>
                  {f.title}
                </Text>
                <Text style={[s.fText, { maxWidth: Math.max(circle, 150) }]}>
                  {f.text}
                </Text>
              </View>
            );
          })}
        </View>

        {/* ---------------- Vive La Experiencia ---------------- */}
        <View style={{ marginTop: isMobile ? 48 : 96 }}>
          <Text style={[s.h2, { fontSize: isMobile ? 26 : 30 }]}>Vive</Text>
          <Text style={[s.h2Accent, { fontSize: isMobile ? 28 : 32 }]}>
            La Experiencia.
          </Text>
        </View>

        <View
          style={[
            s.banners,
            {
              flexDirection: bannerRow ? "row" : "column",
              alignItems: bannerRow ? "flex-end" : "stretch",
              marginTop: 28,
            },
          ]}
        >
          {BANNERS.map((b, i) => (
            <AutoBanner
              key={b.title}
              source={banners[i]}
              title={b.title}
              flex={bannerRow ? b.flex : undefined}
              fallbackRatio={b.ratio}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

/** Banner que toma la proporción real de la imagen, sin recortes ni zoom */
function AutoBanner({
  source,
  title,
  flex,
  fallbackRatio,
}: {
  source?: ImageSourcePropType;
  title: string;
  flex?: number;
  fallbackRatio: number;
}) {
  const [ratio, setRatio] = useState(getRatio(source, fallbackRatio));
  return (
    <View style={[s.banner, { flex, aspectRatio: ratio }]}>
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
        <LinearGradient
          colors={["#050818", "#1B1160"]}
          style={s.bannerFallback}
        >
          <Text style={s.bannerTxt}>{title}</Text>
        </LinearGradient>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { width: "100%", backgroundColor: C.bg },
  inner: { width: "100%", maxWidth: 1280, alignSelf: "center" },

  h1: { fontFamily: F.display, color: C.ink, letterSpacing: -2.2 },
  h1Accent: { fontFamily: F.serif, color: C.accent },
  lead: {
    fontFamily: F.body,
    fontSize: 13,
    lineHeight: 20,
    color: C.muted,
    marginTop: 14,
  },

  circles: { flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start" },
  circle: { overflow: "hidden", backgroundColor: "#050818" },
  circleFallback: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  fTitle: { fontFamily: F.display, fontSize: 12, color: C.ink, marginTop: 14 },
  fText: {
    fontFamily: F.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: C.muted,
    marginTop: 6,
  },

  h2: { fontFamily: F.display, color: C.ink, letterSpacing: -1 },
  h2Accent: { fontFamily: F.serif, color: C.accent, marginTop: -2 },

  banners: { gap: 16 },
  banner: { overflow: "hidden", backgroundColor: "#050818" },
  bannerFallback: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  bannerTxt: {
    fontFamily: F.display,
    fontSize: 16,
    color: "#FFFFFF",
    textAlign: "center",
  },
});
