import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Image,
  type ImageSourcePropType,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { landingColors, landingFonts } from "../theme/landingTokens";

interface LandingLogoProps {
  source?: ImageSourcePropType;
  size: number;
  centered?: boolean;
}

/**
 * Logotipo reutilizable para el Hero y el Footer de la landing page.
 */
export function LandingLogo({
  source,
  size,
  centered = false,
}: LandingLogoProps) {
  if (source) {
    return (
      <Image
        source={source}
        style={{ width: size * 4, height: size * 1.6 }}
        resizeMode="contain"
        accessibilityLabel="CardZone"
      />
    );
  }

  return (
    <View style={centered ? styles.centered : undefined}>
      <Ionicons
        name="flash"
        size={size * 0.9}
        color={landingColors.white}
        style={styles.icon}
      />
      <Text style={[styles.wordmark, { fontSize: size }]}>
        CARD<Text style={styles.accent}>ZONE</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    alignItems: "center",
  },
  icon: {
    alignSelf: "center",
    marginBottom: -4,
  },
  wordmark: {
    fontFamily: landingFonts.display,
    letterSpacing: -0.5,
    color: landingColors.white,
  },
  accent: {
    color: landingColors.cyan,
  },
});

