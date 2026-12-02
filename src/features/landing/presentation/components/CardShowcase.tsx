import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Image,
  type ImageSourcePropType,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  createGlowStyle,
  landingColors,
  landingFonts,
} from "../theme/landingTokens";

interface CardShowcaseProps {
  width: number;
  isDesktop: boolean;
  cardImage?: ImageSourcePropType;
}

/**
 * Escaparate visual de carta coleccionable sobre pedestal neón en el Hero.
 */
export function CardShowcase({
  width,
  isDesktop,
  cardImage,
}: CardShowcaseProps) {
  const stage = isDesktop
    ? Math.min(560, width * 0.42)
    : Math.min(420, width - 40);
  const cardW = stage * 0.5;
  const cardH = cardW * 1.4;

  return (
    <View style={{ width: stage, height: stage * 1.05, alignSelf: "center" }}>
      <View
        style={[
          styles.padOuter,
          {
            width: stage * 0.86,
            height: stage * 0.2,
            bottom: stage * 0.08,
            left: stage * 0.07,
          },
        ]}
      />
      <View
        style={[
          styles.padMid,
          {
            width: stage * 0.74,
            height: stage * 0.15,
            bottom: stage * 0.11,
            left: stage * 0.13,
          },
        ]}
      />
      <LinearGradient
        colors={["#1B1F5E", "#0B0E2A"]}
        style={[
          styles.padTop,
          {
            width: stage * 0.62,
            height: stage * 0.11,
            bottom: stage * 0.135,
            left: stage * 0.19,
          },
        ]}
      />

      {cardImage ? (
        <Image
          source={cardImage}
          resizeMode="contain"
          style={{
            position: "absolute",
            width: stage,
            height: stage * 0.95,
            left: 0,
            bottom: stage * 0.17,
          }}
        />
      ) : (
        <View
          style={[
            styles.cardFrame,
            {
              width: cardW,
              height: cardH,
              left: (stage - cardW) / 2 - stage * 0.02,
              bottom: stage * 0.19,
              transform: [{ perspective: 1200 }, { rotateY: "-9deg" }],
            },
          ]}
        >
          <LinearGradient
            colors={["#FF8A2B", "#B3260E", "#3A0C08"]}
            style={[styles.cardImg, styles.cardFallback]}
          >
            <Text style={styles.fbName}>Charizard V</Text>
            <Text style={styles.fbHint}>
              Agrega tu imagen en la prop cardImage
            </Text>
          </LinearGradient>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  padOuter: {
    position: "absolute",
    borderRadius: 999,
    backgroundColor: "rgba(59,123,255,0.12)",
    borderWidth: 3,
    borderColor: "#2F6BFF",
    ...createGlowStyle(landingColors.neon, 26, 0.9),
  },
  padMid: {
    position: "absolute",
    borderRadius: 999,
    backgroundColor: "#0A0D22",
    borderWidth: 2,
    borderColor: landingColors.violet,
    ...createGlowStyle(landingColors.violet, 14, 0.8),
  },
  padTop: {
    position: "absolute",
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: landingColors.cyan,
    ...createGlowStyle(landingColors.cyan, 10, 0.7),
  },
  cardFrame: {
    position: "absolute",
    borderRadius: 14,
    padding: 4,
    backgroundColor: "#0B1030",
    borderWidth: 3,
    borderColor: "#4C8DFF",
    ...createGlowStyle(landingColors.neon, 34, 0.9),
    ...(Platform.OS === "web"
      ? ({
          boxShadow:
            "0 0 60px rgba(59,123,255,0.65), 0 0 120px rgba(139,92,246,0.35)",
        } as object)
      : null),
  },
  cardImg: {
    flex: 1,
    borderRadius: 9,
  },
  cardFallback: {
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  fbName: {
    fontFamily: landingFonts.display,
    fontSize: 22,
    color: landingColors.white,
  },
  fbHint: {
    fontFamily: landingFonts.mono,
    fontSize: 9,
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
    marginTop: 8,
  },
});

