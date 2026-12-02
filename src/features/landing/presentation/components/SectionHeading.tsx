import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { landingColors, landingFonts } from "../theme/landingTokens";

interface SectionHeadingProps {
  title: string;
  accent: string;
  fontSize: number;
  align?: "flex-start" | "flex-end";
  light?: boolean;
  accentColor?: string;
}

/**
 * Encabezado tipográfico dual (Display + Serif itálico) compartido entre secciones.
 */
export function SectionHeading({
  title,
  accent,
  fontSize,
  align = "flex-start",
  light = false,
  accentColor,
}: SectionHeadingProps) {
  const textAlign = align === "flex-end" ? "right" : "left";

  return (
    <View style={{ alignItems: align }}>
      <Text
        style={[
          styles.title,
          {
            fontSize,
            lineHeight: fontSize * 1.15,
            color: light ? landingColors.ink : landingColors.white,
            textAlign,
          },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          styles.accent,
          {
            fontSize: fontSize * 1.12,
            lineHeight: fontSize * 1.2,
            color:
              accentColor ??
              (light ? landingColors.accentLight : landingColors.cyan),
            textAlign,
          },
        ]}
      >
        {accent}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: landingFonts.display,
    letterSpacing: -1.8,
  },
  accent: {
    fontFamily: landingFonts.serif,
  },
});

