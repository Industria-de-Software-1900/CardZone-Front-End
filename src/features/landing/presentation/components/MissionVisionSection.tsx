import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Image,
  type ImageSourcePropType,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
} from "react-native";
import { MISSION_VISION_COPY } from "../../domain/landingContent";
import { useLandingLayout } from "../hooks/useLandingLayout";
import { landingColors, landingFonts } from "../theme/landingTokens";
import { resolveImageAspectRatio } from "../utils/imageRatio";

interface MissionVisionSectionProps {
  background?: ImageSourcePropType;
}

interface EditorialBlockProps {
  title: string;
  body: string;
  titleStyle: StyleProp<TextStyle>;
  isDesktop: boolean;
  isMobile: boolean;
}

function EditorialBlock({
  title,
  body,
  titleStyle,
  isDesktop,
  isMobile,
}: EditorialBlockProps) {
  return (
    <View style={{ flex: isDesktop ? 1 : undefined }}>
      <Text
        style={[
          titleStyle,
          {
            textAlign: isMobile ? "left" : "center",
            marginBottom: isDesktop ? 28 : 16,
          },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          styles.body,
          { fontSize: isMobile ? 15 : 16, lineHeight: isMobile ? 24 : 26 },
        ]}
      >
        {body}
      </Text>
    </View>
  );
}

/**
 * Sección editorial de Misión y Visión con fondo fotográfico adaptable.
 */
export function MissionVisionSection({
  background,
}: MissionVisionSectionProps) {
  const { width, isDesktop, isMobile, horizontalPadding } =
    useLandingLayout(860);

  const titleSize = isDesktop ? 44 : isMobile ? 34 : 40;
  const ratio = resolveImageAspectRatio(background, 711 / 403);
  const keepRatio = width >= 640;

  const content = (
    <>
      {background ? (
        <Image
          source={background}
          resizeMode="cover"
          style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
        />
      ) : null}
      <LinearGradient
        colors={[
          "rgba(7,10,18,0.55)",
          "rgba(7,10,18,0.35)",
          "rgba(7,10,18,0.7)",
        ]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View
        style={[
          keepRatio ? StyleSheet.absoluteFill : null,
          styles.inner,
          {
            paddingHorizontal: horizontalPadding,
            paddingTop: keepRatio ? Math.min(width * 0.06, 90) : 48,
            paddingBottom: keepRatio ? 24 : 48,
            flexDirection: isDesktop ? "row" : "column",
            gap: isDesktop ? 56 : 44,
          },
        ]}
      >
        <EditorialBlock
          title={MISSION_VISION_COPY.missionTitle}
          body={MISSION_VISION_COPY.missionBody}
          titleStyle={[
            styles.titleSans,
            { fontSize: titleSize, lineHeight: titleSize * 1.2 },
          ]}
          isDesktop={isDesktop}
          isMobile={isMobile}
        />
        <EditorialBlock
          title={MISSION_VISION_COPY.visionTitle}
          body={MISSION_VISION_COPY.visionBody}
          titleStyle={[
            styles.titleSerif,
            { fontSize: titleSize * 1.1, lineHeight: titleSize * 1.3 },
          ]}
          isDesktop={isDesktop}
          isMobile={isMobile}
        />
      </View>
    </>
  );

  const rootStyle = [styles.root, keepRatio ? { aspectRatio: ratio } : null];

  return background ? (
    <View style={rootStyle}>{content}</View>
  ) : (
    <LinearGradient
      colors={["#0B1030", "#0E3A5C", "#1B1160"]}
      style={rootStyle}
    >
      {content}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    width: "100%",
    backgroundColor: landingColors.bgDark,
    overflow: "hidden",
  },
  inner: {
    width: "100%",
    maxWidth: 1280,
    alignSelf: "center",
  },
  titleSans: {
    fontFamily: landingFonts.body,
    color: landingColors.white,
    letterSpacing: -1.2,
  },
  titleSerif: {
    fontFamily: landingFonts.serif,
    color: landingColors.cyan,
  },
  body: {
    fontFamily: landingFonts.body,
    color: "rgba(255,255,255,0.92)",
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
});

