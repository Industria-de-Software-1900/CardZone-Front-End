import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Image,
  type ImageSourcePropType,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  PLATFORM_BANNERS,
  PLATFORM_FEATURES,
} from "../../domain/landingContent";
import { useLandingLayout } from "../hooks/useLandingLayout";
import { landingColors, landingFonts } from "../theme/landingTokens";
import { AspectImage } from "./AspectImage";
import { SectionHeading } from "./SectionHeading";

interface PlatformSectionProps {
  featureImages?: ImageSourcePropType[];
  banners?: ImageSourcePropType[];
  circleFit?: "cover" | "contain";
}

/**
 * Sección "Una Plataforma hecha para Coleccionistas" y banners "Vive La Experiencia".
 */
export function PlatformSection({
  featureImages = [],
  banners = [],
  circleFit = "cover",
}: PlatformSectionProps) {
  const { width, isDesktop, isTablet, isMobile, horizontalPadding } =
    useLandingLayout(960);

  const contentW = Math.min(width, 1280) - horizontalPadding * 2;
  const bigTitle = isDesktop ? Math.min(56, width * 0.047) : isMobile ? 30 : 42;

  const cols = isDesktop ? 6 : isTablet ? 3 : 2;
  const gap = isDesktop ? 20 : 24;
  const cell = (contentW - gap * (cols - 1)) / cols;
  const circle = Math.min(isDesktop ? 170 : 150, cell);
  const bannerRow = width >= 720;

  return (
    <View
      style={[
        styles.root,
        {
          paddingHorizontal: horizontalPadding,
          paddingVertical: isMobile ? 40 : 72,
        },
      ]}
    >
      <View style={styles.inner}>
        <View
          style={{
            alignItems: isDesktop || isTablet ? "flex-end" : "flex-start",
          }}
        >
          <Text
            style={[
              styles.h1,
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
                styles.h1Accent,
                { fontSize: bigTitle * 1.1, lineHeight: bigTitle * 1.2 },
              ]}
            >
              Coleccionistas
            </Text>
            <Text style={[styles.lead, { width: isMobile ? "100%" : 320 }]}>
              Organiza, sigue y haz crecer tu colección con herramientas
              diseñadas especialmente para ti.
            </Text>
          </View>
        </View>

        <View style={[styles.circles, { gap, marginTop: isMobile ? 32 : 64 }]}>
          {PLATFORM_FEATURES.map((feature, index) => {
            const img = featureImages[index];
            const stagger = isDesktop && index % 2 === 1 ? 26 : 0;
            return (
              <View
                key={feature.title}
                style={{ width: cell, marginTop: stagger }}
              >
                <View
                  style={[
                    styles.circle,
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
                      style={styles.circleFallback}
                    >
                      <Ionicons
                        name={feature.icon}
                        size={circle * 0.32}
                        color="#7FC4FF"
                      />
                    </LinearGradient>
                  )}
                </View>
                <Text
                  style={[styles.fTitle, { maxWidth: Math.max(circle, 150) }]}
                >
                  {feature.title}
                </Text>
                <Text
                  style={[styles.fText, { maxWidth: Math.max(circle, 150) }]}
                >
                  {feature.text}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={{ marginTop: isMobile ? 48 : 96 }}>
          <SectionHeading
            title="Vive"
            accent="La Experiencia."
            fontSize={isMobile ? 26 : 30}
            light
            accentColor={landingColors.accentMedium}
          />
        </View>

        <View
          style={[
            styles.banners,
            {
              flexDirection: bannerRow ? "row" : "column",
              alignItems: bannerRow ? "flex-end" : "stretch",
              marginTop: 28,
            },
          ]}
        >
          {PLATFORM_BANNERS.map((banner, index) => (
            <AspectImage
              key={banner.title}
              source={banners[index]}
              fallbackRatio={banner.ratio}
              style={[styles.banner, bannerRow ? { flex: banner.flex } : null]}
              fallback={
                <LinearGradient
                  colors={["#050818", "#1B1160"]}
                  style={styles.bannerFallback}
                >
                  <Text style={styles.bannerTxt}>{banner.title}</Text>
                </LinearGradient>
              }
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: "100%",
    backgroundColor: landingColors.bgLight,
  },
  inner: {
    width: "100%",
    maxWidth: 1280,
    alignSelf: "center",
  },
  h1: {
    fontFamily: landingFonts.display,
    color: landingColors.ink,
    letterSpacing: -2.2,
  },
  h1Accent: {
    fontFamily: landingFonts.serif,
    color: landingColors.accentMedium,
  },
  lead: {
    fontFamily: landingFonts.body,
    fontSize: 13,
    lineHeight: 20,
    color: landingColors.mutedLight,
    marginTop: 14,
  },
  circles: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
  },
  circle: {
    overflow: "hidden",
    backgroundColor: "#050818",
  },
  circleFallback: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  fTitle: {
    fontFamily: landingFonts.display,
    fontSize: 12,
    color: landingColors.ink,
    marginTop: 14,
  },
  fText: {
    fontFamily: landingFonts.body,
    fontSize: 10.5,
    lineHeight: 15,
    color: landingColors.mutedLight,
    marginTop: 6,
  },
  banners: {
    gap: 16,
  },
  banner: {
    overflow: "hidden",
    backgroundColor: "#050818",
  },
  bannerFallback: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  bannerTxt: {
    fontFamily: landingFonts.display,
    fontSize: 16,
    color: landingColors.white,
    textAlign: "center",
  },
});
