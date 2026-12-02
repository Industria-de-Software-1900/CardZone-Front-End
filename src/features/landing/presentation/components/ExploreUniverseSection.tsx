import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { type ImageSourcePropType, StyleSheet, Text, View } from "react-native";
import { EXPLORE_CAPTIONS } from "../../domain/landingContent";
import { useLandingLayout } from "../hooks/useLandingLayout";
import { landingColors, landingFonts } from "../theme/landingTokens";
import { AspectImage } from "./AspectImage";
import { SectionHeading } from "./SectionHeading";

interface ExploreUniverseSectionProps {
  screenshot?: ImageSourcePropType;
  pageLabel?: string;
}

/**
 * Sección "Explora el Universo CardZone" con vista previa del marketplace.
 */
export function ExploreUniverseSection({
  screenshot,
  pageLabel = "01 / 07",
}: ExploreUniverseSectionProps) {
  const { isDesktop, isMobile, horizontalPadding } = useLandingLayout(860);
  const titleSize = isDesktop ? 48 : isMobile ? 30 : 40;

  return (
    <View
      style={[
        styles.root,
        {
          paddingHorizontal: horizontalPadding,
          paddingTop: isMobile ? 32 : 48,
          paddingBottom: isMobile ? 40 : 64,
        },
      ]}
    >
      <View style={styles.inner}>
        <View
          style={[
            styles.header,
            isMobile && { flexDirection: "column", gap: 18 },
          ]}
        >
          <Text style={styles.pager}>{pageLabel}</Text>
          <SectionHeading
            title="Explora el Universo"
            accent="CardZone"
            fontSize={titleSize}
            align={isMobile ? "flex-start" : "flex-end"}
            light
            accentColor={landingColors.accentLight}
          />
        </View>

        <AspectImage
          source={screenshot}
          fallbackRatio={1.75}
          resizeMode="cover"
          style={[styles.shot, { marginTop: isMobile ? 24 : 36 }]}
          fallback={
            <LinearGradient
              colors={["#0B1020", "#111A33"]}
              style={styles.placeholder}
            >
              <Text style={styles.placeholderText}>
                Agrega tu captura en la prop screenshot
              </Text>
            </LinearGradient>
          }
        />

        <View
          style={[
            styles.captions,
            { flexDirection: isMobile ? "column" : "row", gap: 20 },
          ]}
        >
          {EXPLORE_CAPTIONS.map((caption) => (
            <View key={caption} style={{ flex: isMobile ? undefined : 1 }}>
              <View style={styles.rule}>
                <View style={styles.ruleDot} />
              </View>
              <Text style={[styles.caption, { fontSize: isMobile ? 14 : 13 }]}>
                {caption}
              </Text>
            </View>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  pager: {
    fontFamily: landingFonts.mono,
    fontSize: 10,
    letterSpacing: 1.5,
    color: landingColors.accentLight,
    marginTop: 6,
  },
  shot: {
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: "#0B1020",
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    fontFamily: landingFonts.mono,
    fontSize: 12,
    color: "#7F93BD",
  },
  captions: {
    marginTop: 22,
  },
  rule: {
    height: 1,
    backgroundColor: landingColors.lineDark,
    marginBottom: 14,
    justifyContent: "center",
  },
  ruleDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: landingColors.ink,
    marginLeft: -1,
  },
  caption: {
    fontFamily: landingFonts.body,
    color: landingColors.ink,
  },
});

