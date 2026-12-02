import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  type ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { LandingSectionId } from "../../domain/landingContent";
import { useLandingLayout } from "../hooks/useLandingLayout";
import { landingColors, landingFonts } from "../theme/landingTokens";
import { CardShowcase } from "./CardShowcase";
import { HeroNavbar } from "./HeroNavbar";

interface HeroSectionProps {
  cardImage?: ImageSourcePropType;
  logo?: ImageSourcePropType;
  onExplore?: () => void;
  onPublish?: () => void;
  onRegister?: () => void;
  onLogin?: () => void;
  onNavigateSection?: (section: LandingSectionId) => void;
}

/**
 * Sección Hero de la landing page: navegación, propuesta de valor, CTAs y escaparate de carta.
 */
export function HeroSection({
  cardImage,
  logo,
  onExplore,
  onPublish,
  onRegister,
  onLogin,
  onNavigateSection,
}: HeroSectionProps) {
  const { width, isDesktop, isMobile, horizontalPadding } =
    useLandingLayout(960);

  const h1 = isDesktop ? Math.min(60, width * 0.042) : isMobile ? 34 : 46;

  return (
    <View style={[styles.root, { minHeight: isDesktop ? 720 : undefined }]}>
      <LinearGradient
        colors={["rgba(139,92,246,0)", "rgba(139,92,246,0.22)"]}
        start={{ x: 0.3, y: 0.3 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <HeroNavbar
        logo={logo}
        isDesktop={isDesktop}
        isMobile={isMobile}
        horizontalPadding={horizontalPadding}
        onNavigateSection={onNavigateSection}
        onRegister={onRegister}
        onLogin={onLogin}
      />

      <View
        style={[
          styles.content,
          {
            paddingHorizontal: horizontalPadding,
            flexDirection: isDesktop ? "row" : "column",
            alignItems: isDesktop ? "center" : "stretch",
          },
        ]}
      >
        <View
          style={{
            flex: isDesktop ? 1 : undefined,
            maxWidth: 620,
            paddingTop: isDesktop ? 0 : 24,
          }}
        >
          <View style={styles.eyebrowRow}>
            <View style={styles.dot} />
            <Text
              style={[
                styles.eyebrow,
                isMobile && { fontSize: 10, letterSpacing: 1.5 },
              ]}
            >
              TCG · VIDEOJUEGOS · COLECCIONABLES
            </Text>
          </View>

          <Text style={[styles.h1, { fontSize: h1, lineHeight: h1 * 1.25 }]}>
            Tu Colección, Tu Comunidad
          </Text>
          <Text style={[styles.h1, { fontSize: h1, lineHeight: h1 * 1.25 }]}>
            Tu próxima.{" "}
            <Text style={[styles.accent, { fontSize: h1 * 1.05 }]}>
              Gran Adquisición.
            </Text>
          </Text>

          <Text style={[styles.sub, { fontSize: isMobile ? 15 : 17 }]}>
            Donde los coleccionistas compran, venden e intercambian sus cartas y
            juegos con confianza.
          </Text>

          <View
            style={[
              styles.ctaRow,
              isMobile && { flexDirection: "column", alignItems: "stretch" },
            ]}
          >
            <Pressable
              style={styles.primary}
              onPress={onExplore}
              accessibilityRole="button"
            >
              <Text style={styles.primaryTxt}>Explorar{"\n"}Colección</Text>
              <Ionicons
                name="arrow-up-outline"
                size={14}
                color={landingColors.white}
                style={{ transform: [{ rotate: "45deg" }] }}
              />
            </Pressable>
            <Pressable
              style={styles.secondary}
              onPress={onPublish ?? onRegister}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryTxt}>Publicar{"\n"}un Artículo</Text>
              <Ionicons
                name="arrow-up-outline"
                size={14}
                color={landingColors.white}
              />
            </Pressable>
          </View>
        </View>

        <View
          style={{
            flex: isDesktop ? 1 : undefined,
            marginTop: isDesktop ? 0 : 48,
          }}
        >
          <CardShowcase
            width={width}
            isDesktop={isDesktop}
            cardImage={cardImage}
          />
        </View>
      </View>

      {isDesktop ? (
        <View style={[styles.scroll, { left: horizontalPadding - 8 }]}>
          <View style={styles.scrollLine} />
          <Text style={styles.scrollTxt}>SCROLL TO EXPLORE</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: landingColors.bgDark,
    overflow: "hidden",
    paddingBottom: 56,
  },
  content: {
    flex: 1,
    gap: 24,
    paddingTop: 24,
  },
  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 28,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: landingColors.cyan,
  },
  eyebrow: {
    fontFamily: landingFonts.mono,
    fontSize: 12,
    letterSpacing: 2.5,
    color: "#B8C0D0",
  },
  h1: {
    fontFamily: landingFonts.display,
    color: landingColors.white,
    letterSpacing: -2.2,
  },
  accent: {
    fontFamily: landingFonts.serif,
    color: landingColors.cyan,
    letterSpacing: 0,
  },
  sub: {
    fontFamily: landingFonts.body,
    color: landingColors.muted,
    lineHeight: 26,
    marginTop: 28,
    maxWidth: 440,
  },
  ctaRow: {
    flexDirection: "row",
    gap: 14,
    marginTop: 36,
    alignItems: "center",
  },
  primary: {
    backgroundColor: landingColors.blue,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 4,
  },
  primaryTxt: {
    fontFamily: landingFonts.body,
    fontSize: 11,
    color: landingColors.white,
    lineHeight: 14,
  },
  secondary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: landingColors.borderLight,
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  secondaryTxt: {
    fontFamily: landingFonts.body,
    fontSize: 11,
    color: landingColors.white,
    lineHeight: 14,
  },
  scroll: {
    position: "absolute",
    bottom: 28,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  scrollLine: {
    width: 2,
    height: 30,
    backgroundColor: landingColors.neon,
  },
  scrollTxt: {
    fontFamily: landingFonts.mono,
    fontSize: 9,
    letterSpacing: 1.5,
    color: landingColors.muted,
  },
});

