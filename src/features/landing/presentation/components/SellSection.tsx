import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { type ImageSourcePropType, StyleSheet, Text, View } from "react-native";
import { useLandingLayout } from "../hooks/useLandingLayout";
import { landingColors, landingFonts } from "../theme/landingTokens";
import { AspectImage } from "./AspectImage";
import { SectionHeading } from "./SectionHeading";

interface SellSectionProps {
  image?: ImageSourcePropType;
}

/**
 * Sección dirigida a vendedores y tiendas de coleccionables.
 */
export function SellSection({ image }: SellSectionProps) {
  const { width, isDesktop, isMobile, horizontalPadding } =
    useLandingLayout(960);

  const titleSize = isDesktop
    ? Math.min(72, width * 0.045)
    : isMobile
      ? 34
      : 48;
  const bodySize = isDesktop ? 22 : isMobile ? 16 : 19;

  const heading = (
    <SectionHeading
      title="¿Vendes o tienes"
      accent="una tienda?"
      fontSize={titleSize}
      align={isMobile ? "flex-start" : "flex-end"}
    />
  );

  const paragraph = (
    <Text
      style={[
        styles.body,
        {
          fontSize: bodySize,
          lineHeight: bodySize * 1.5,
          marginTop: isDesktop ? 48 : 24,
        },
      ]}
    >
      Únete a CardZone y llega a una comunidad de coleccionistas apasionados. Ya
      sea que vendas de forma ocasional o tengas una tienda física, aquí
      encontrarás las herramientas para crecer.
    </Text>
  );

  const storeImage = (
    <AspectImage
      source={image}
      fallbackRatio={0.98}
      fallback={
        <LinearGradient colors={["#0B1030", "#1B1160"]} style={styles.fallback}>
          <MaterialCommunityIcons
            name="storefront-outline"
            size={96}
            color="#7FC4FF"
          />
        </LinearGradient>
      }
    />
  );

  return (
    <View
      style={[
        styles.root,
        {
          paddingHorizontal: horizontalPadding,
          paddingVertical: isMobile ? 40 : 80,
        },
      ]}
    >
      {isDesktop ? (
        <View
          style={[
            styles.inner,
            { flexDirection: "row", alignItems: "center", gap: 56 },
          ]}
        >
          <View style={{ flex: 1.1 }}>{storeImage}</View>
          <View style={{ flex: 1 }}>
            {heading}
            {paragraph}
          </View>
        </View>
      ) : (
        <View style={[styles.inner, { gap: 24 }]}>
          {heading}
          <View style={{ width: "100%", maxWidth: 560, alignSelf: "center" }}>
            {storeImage}
          </View>
          {paragraph}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: "100%",
    backgroundColor: landingColors.bgSell,
  },
  inner: {
    width: "100%",
    maxWidth: 1280,
    alignSelf: "center",
  },
  body: {
    fontFamily: landingFonts.body,
    color: "#9AA3B8",
  },
  fallback: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
});
