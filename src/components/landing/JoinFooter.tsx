// src/components/landing/JoinFooter.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  Platform,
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
import { SpaceMono_400Regular } from "@expo-google-fonts/space-mono";

const C = {
  bg: "#070A12",
  footer: "#0A0D14",
  white: "#FFFFFF",
  cyan: "#22D3EE",
  muted: "#8A93A6",
  sub: "#B4BCCB",
};
const F = {
  display: "SpaceGrotesk_700Bold",
  body: "SpaceGrotesk_500Medium",
  mono: "SpaceMono_400Regular",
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

type Props = {
  /** Fondo con las figuras y el brillo neón (sin texto). Ej: require('../../../assets/unete-bg.png') */
  background?: ImageSourcePropType;
  /** Logo del footer (opcional) */
  logo?: ImageSourcePropType;
  onExplore?: () => void;
};

export default function JoinFooter({ background, logo, onExplore }: Props) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;
  const isMobile = width < 640;
  const keepRatio = !isMobile;

  const [ratio, setRatio] = useState(getRatio(background, 718 / 365));

  const [loaded] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
    SpaceMono_400Regular,
  });
  if (!loaded) return null;

  const pad = isDesktop ? 64 : isMobile ? 20 : 40;
  const big = isDesktop ? Math.min(118, width * 0.088) : isMobile ? 52 : 80;

  return (
    <View style={s.root}>
      {/* ------------------------- Zona principal ------------------------- */}
      <View
        style={[
          s.stage,
          keepRatio
            ? { aspectRatio: ratio }
            : { minHeight: 560, paddingVertical: 56 },
        ]}
      >
        {background ? (
          <Image
            source={background}
            resizeMode="cover"
            style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
            onLoad={(e) => {
              const src = (e.nativeEvent as any)?.source;
              if (src?.width && src?.height) setRatio(src.width / src.height);
            }}
          />
        ) : (
          <LinearGradient
            colors={["#0A0E24", "#101A4A", "#2A1470"]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        )}
        {/* Leve oscurecido para que el texto se lea */}
        <LinearGradient
          colors={[
            "rgba(7,10,18,0.25)",
            "rgba(7,10,18,0.1)",
            "rgba(7,10,18,0.3)",
          ]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View
          style={[
            s.center,
            keepRatio ? StyleSheet.absoluteFill : null,
            { paddingHorizontal: pad },
          ]}
        >
          <Text
            style={[s.eyebrow, isMobile && { fontSize: 9, letterSpacing: 2 }]}
          >
            TU PASIÓN · NUESTRA COMUNIDAD
          </Text>

          <Text style={[s.join, { fontSize: big, lineHeight: big * 1.1 }]}>
            Únete a
          </Text>
          <Text style={[s.brand, { fontSize: big, lineHeight: big * 1.1 }]}>
            CARDZONE
          </Text>

          <Text
            style={[
              s.sub,
              { fontSize: isMobile ? 14 : 15, maxWidth: isMobile ? 320 : 560 },
            ]}
          >
            Descubre, colecciona, vende y forma parte de una comunidad
            apasionada por el mundo geek.
          </Text>

          <Pressable onPress={onExplore} style={s.ctaWrap}>
            <LinearGradient
              colors={["#17D8F5", "#7C5CFF"]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={s.cta}
            >
              <Ionicons name="rocket-outline" size={16} color={C.white} />
              <Text style={s.ctaTxt}>Explorar ahora</Text>
              <Ionicons name="arrow-forward" size={16} color={C.white} />
            </LinearGradient>
          </Pressable>
        </View>
      </View>

      {/* ------------------------- Footer ------------------------- */}
      <View
        style={[
          s.footer,
          {
            paddingHorizontal: pad,
            flexDirection: isMobile ? "column" : "row",
            gap: isMobile ? 14 : 0,
          },
        ]}
      >
        <Text style={s.copy}>
          © {new Date().getFullYear()}{" "}
          <Text style={{ color: C.cyan }}>CARDZONE</Text>. Todos los derechos
          reservados
        </Text>
        <FooterLogo logo={logo} />
      </View>
    </View>
  );
}

function FooterLogo({ logo }: { logo?: ImageSourcePropType }) {
  if (logo)
    return (
      <Image
        source={logo}
        style={{ width: 110, height: 40 }}
        resizeMode="contain"
      />
    );
  return (
    <View style={{ alignItems: "center" }}>
      <Ionicons
        name="flash"
        size={16}
        color={C.white}
        style={{ marginBottom: -3 }}
      />
      <Text
        style={{
          fontFamily: F.display,
          fontSize: 18,
          letterSpacing: -0.5,
          color: C.white,
        }}
      >
        CARD<Text style={{ color: C.cyan }}>ZONE</Text>
      </Text>
    </View>
  );
}

const glow = (color: string, r: number, o = 0.7) =>
  ({
    shadowColor: color,
    shadowOpacity: o,
    shadowRadius: r,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  }) as const;

const brandWeb =
  Platform.OS === "web"
    ? ({
        WebkitTextStroke: "2px #2EC7F5",
        textShadow:
          "0 0 24px rgba(46,199,245,0.55), 0 0 60px rgba(47,107,255,0.45)",
      } as object)
    : null;

const s = StyleSheet.create({
  root: { width: "100%", backgroundColor: C.bg },
  stage: {
    width: "100%",
    overflow: "hidden",
    backgroundColor: C.bg,
    justifyContent: "center",
  },
  center: { alignItems: "center", justifyContent: "center" },

  eyebrow: {
    fontFamily: F.mono,
    fontSize: 11,
    letterSpacing: 3,
    color: C.sub,
    marginBottom: 18,
    textAlign: "center",
  },
  join: {
    fontFamily: F.body,
    color: C.white,
    letterSpacing: -3,
    textAlign: "center",
  },
  brand: {
    fontFamily: F.display,
    color: "#0A1A52",
    letterSpacing: 2,
    textAlign: "center",
    textShadowColor: C.cyan,
    textShadowRadius: 22,
    textShadowOffset: { width: 0, height: 0 },
    ...(brandWeb as object),
  },
  sub: {
    fontFamily: F.body,
    color: C.sub,
    textAlign: "center",
    lineHeight: 22,
    marginTop: 22,
  },

  ctaWrap: { marginTop: 28, borderRadius: 999, ...glow("#17D8F5", 18, 0.55) },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 30,
    borderRadius: 999,
  },
  ctaTxt: { fontFamily: F.body, fontSize: 14, color: C.white },

  footer: {
    backgroundColor: C.footer,
    minHeight: 68,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "space-between",
  },
  copy: {
    fontFamily: F.body,
    fontSize: 11,
    color: C.muted,
    textAlign: "center",
  },
});
