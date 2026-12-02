import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Image,
  type ImageLoadEvent,
  type ImageSourcePropType,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLandingLayout } from "../hooks/useLandingLayout";
import {
  createGlowStyle,
  landingColors,
  landingFonts,
} from "../theme/landingTokens";
import { resolveImageAspectRatio } from "../utils/imageRatio";
import { LandingLogo } from "./LandingLogo";

interface JoinFooterSectionProps {
  background?: ImageSourcePropType;
  logo?: ImageSourcePropType;
  onRegister?: () => void;
}

/**
 * Sección final "Únete a CARDZONE" conectada con el registro de cuenta y footer legal.
 */
export function JoinFooterSection({
  background,
  logo,
  onRegister,
}: JoinFooterSectionProps) {
  const { width, isDesktop, isMobile, horizontalPadding } =
    useLandingLayout(960);
  const keepRatio = !isMobile;
  const [ratio, setRatio] = useState(() =>
    resolveImageAspectRatio(background, 718 / 365),
  );

  const bigTitle = isDesktop
    ? Math.min(118, width * 0.088)
    : isMobile
      ? 52
      : 80;

  const handleImageLoad = (event: ImageLoadEvent) => {
    const src = event.nativeEvent?.source;
    if (src?.width && src?.height) {
      setRatio(src.width / src.height);
    }
  };

  return (
    <View style={styles.root}>
      <View
        style={[
          styles.stage,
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
            onLoad={handleImageLoad}
          />
        ) : (
          <LinearGradient
            colors={["#0A0E24", "#101A4A", "#2A1470"]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        )}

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
            styles.center,
            keepRatio ? StyleSheet.absoluteFill : null,
            { paddingHorizontal: horizontalPadding },
          ]}
        >
          <Text
            style={[
              styles.eyebrow,
              isMobile && { fontSize: 9, letterSpacing: 2 },
            ]}
          >
            TU PASIÓN · NUESTRA COMUNIDAD
          </Text>

          <Text
            style={[
              styles.join,
              { fontSize: bigTitle, lineHeight: bigTitle * 1.1 },
            ]}
          >
            Únete a
          </Text>
          <Text
            style={[
              styles.brand,
              { fontSize: bigTitle, lineHeight: bigTitle * 1.1 },
            ]}
          >
            CARDZONE
          </Text>

          <Text
            style={[
              styles.sub,
              {
                fontSize: isMobile ? 14 : 15,
                maxWidth: isMobile ? 320 : 560,
              },
            ]}
          >
            Descubre, colecciona, vende y forma parte de una comunidad
            apasionada por el mundo geek.
          </Text>

          <Pressable
            onPress={onRegister}
            style={styles.ctaWrap}
            accessibilityRole="button"
          >
            <LinearGradient
              colors={["#17D8F5", "#7C5CFF"]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.cta}
            >
              <Ionicons
                name="rocket-outline"
                size={16}
                color={landingColors.white}
              />
              <Text style={styles.ctaTxt}>Crear cuenta ahora</Text>
              <Ionicons
                name="arrow-forward"
                size={16}
                color={landingColors.white}
              />
            </LinearGradient>
          </Pressable>
        </View>
      </View>

      <View
        style={[
          styles.footer,
          {
            paddingHorizontal: horizontalPadding,
            flexDirection: isMobile ? "column" : "row",
            gap: isMobile ? 14 : 0,
          },
        ]}
      >
        <Text style={styles.copy}>
          © {new Date().getFullYear()}{" "}
          <Text style={{ color: landingColors.cyan }}>CARDZONE</Text>. Todos los
          derechos reservados
        </Text>
        <LandingLogo source={logo} size={18} centered />
      </View>
    </View>
  );
}

const brandWeb =
  Platform.OS === "web"
    ? ({
        WebkitTextStroke: "2px #2EC7F5",
        textShadow:
          "0 0 24px rgba(46,199,245,0.55), 0 0 60px rgba(47,107,255,0.45)",
      } as object)
    : null;

const styles = StyleSheet.create({
  root: {
    width: "100%",
    backgroundColor: landingColors.bgDark,
  },
  stage: {
    width: "100%",
    overflow: "hidden",
    backgroundColor: landingColors.bgDark,
    justifyContent: "center",
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  eyebrow: {
    fontFamily: landingFonts.mono,
    fontSize: 11,
    letterSpacing: 3,
    color: landingColors.subLight,
    marginBottom: 18,
    textAlign: "center",
  },
  join: {
    fontFamily: landingFonts.body,
    color: landingColors.white,
    letterSpacing: -3,
    textAlign: "center",
  },
  brand: {
    fontFamily: landingFonts.display,
    color: "#0A1A52",
    letterSpacing: 2,
    textAlign: "center",
    textShadowColor: landingColors.cyan,
    textShadowRadius: 22,
    textShadowOffset: { width: 0, height: 0 },
    ...(brandWeb as object),
  },
  sub: {
    fontFamily: landingFonts.body,
    color: landingColors.subLight,
    textAlign: "center",
    lineHeight: 22,
    marginTop: 22,
  },
  ctaWrap: {
    marginTop: 28,
    borderRadius: 999,
    ...createGlowStyle("#17D8F5", 18, 0.55),
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 30,
    borderRadius: 999,
  },
  ctaTxt: {
    fontFamily: landingFonts.body,
    fontSize: 14,
    color: landingColors.white,
  },
  footer: {
    backgroundColor: landingColors.footer,
    minHeight: 68,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "space-between",
  },
  copy: {
    fontFamily: landingFonts.body,
    fontSize: 11,
    color: landingColors.muted,
    textAlign: "center",
  },
});
