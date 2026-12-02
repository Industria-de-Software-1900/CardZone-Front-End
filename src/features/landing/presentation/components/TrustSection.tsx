import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Image,
  type ImageSourcePropType,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ITEM_CONDITIONS, TRUST_FEATURES } from "../../domain/landingContent";
import { useLandingLayout } from "../hooks/useLandingLayout";
import {
  createGlowStyle,
  landingColors,
  landingFonts,
} from "../theme/landingTokens";
import { AspectImage } from "./AspectImage";
import { SectionHeading } from "./SectionHeading";

interface TrustSectionProps {
  illustration?: ImageSourcePropType;
  avatar?: ImageSourcePropType;
}

function CollectorPreviewCards({ avatar }: { avatar?: ImageSourcePropType }) {
  return (
    <View style={styles.neonOuter}>
      <View style={styles.panel}>
        <View style={styles.profileRow}>
          <View style={styles.avatarRing}>
            {avatar ? (
              <Image source={avatar} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Ionicons name="person" size={32} color="#9FD8FF" />
              </View>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>ColeccionistaHN</Text>
            <View style={styles.starsRow}>
              {[0, 1, 2, 3].map((i) => (
                <Ionicons key={i} name="star" size={14} color="#3B9BFF" />
              ))}
              <Ionicons name="star-half" size={14} color="#3B9BFF" />
              <Text style={styles.rating}>4.9</Text>
            </View>
          </View>
        </View>
        <View style={styles.metaRow}>
          <Ionicons
            name="shield-checkmark-outline"
            size={16}
            color={landingColors.cyan}
          />
          <Text style={styles.metaTxt}>Miembro verificado</Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons
            name="people-outline"
            size={16}
            color={landingColors.cyan}
          />
          <Text style={styles.metaTxt}>120+ calificaciones</Text>
        </View>
      </View>
    </View>
  );
}

function ConditionsCard() {
  return (
    <View style={styles.neonOuter}>
      <View style={styles.panel}>
        <View style={styles.stateHeader}>
          <MaterialCommunityIcons
            name="cube-outline"
            size={20}
            color={landingColors.cyan}
          />
          <Text style={styles.stateTitle}>Estado del artículo</Text>
        </View>
        {ITEM_CONDITIONS.map((condition) => (
          <View key={condition.label} style={styles.stateRow}>
            <Text style={styles.stateLabel}>{condition.label}</Text>
            <View
              style={[
                styles.pill,
                { backgroundColor: condition.bg, borderColor: condition.bd },
              ]}
            >
              <Text style={[styles.pillTxt, { color: condition.fg }]}>
                {condition.pill}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * Sección de confianza: Zona Protegida, estados estandarizados y reputación.
 */
export function TrustSection({ illustration, avatar }: TrustSectionProps) {
  const { isDesktop, isMobile, horizontalPadding } = useLandingLayout(960);
  const titleSize = isDesktop ? 52 : isMobile ? 34 : 44;

  const heading = (
    <SectionHeading
      title="Colecciona con"
      accent="Confianza"
      fontSize={titleSize}
      align={isDesktop ? "flex-end" : "flex-start"}
    />
  );

  const art = (
    <AspectImage
      source={illustration}
      fallbackRatio={1.6}
      style={isDesktop ? { maxHeight: 420 } : undefined}
      fallback={
        <View style={styles.artFallback}>
          <MaterialCommunityIcons
            name="shield-lock"
            size={isMobile ? 120 : 170}
            color={landingColors.cyan}
            style={styles.artGlow}
          />
        </View>
      }
    />
  );

  const features = (
    <View
      style={[styles.features, { flexDirection: isDesktop ? "row" : "column" }]}
    >
      {TRUST_FEATURES.map((feature, index) => (
        <View
          key={feature.title}
          style={[
            styles.feature,
            isDesktop
              ? {
                  flex: 1,
                  borderLeftWidth: 1,
                  borderRightWidth: index === TRUST_FEATURES.length - 1 ? 1 : 0,
                  minHeight: 190,
                }
              : { borderTopWidth: index === 0 ? 0 : 1, paddingVertical: 20 },
          ]}
        >
          <View style={[styles.fIcon, { backgroundColor: feature.tint }]}>
            <Ionicons name={feature.icon} size={16} color={feature.iconColor} />
          </View>
          <Text style={[styles.fTitle, { marginTop: isDesktop ? 40 : 14 }]}>
            {feature.title}
          </Text>
          <Text style={styles.fText}>{feature.text}</Text>
        </View>
      ))}
    </View>
  );

  const cards = (
    <View
      style={{
        width: "100%",
        maxWidth: 360,
        alignSelf: isDesktop ? "flex-end" : "flex-start",
        gap: 10,
      }}
    >
      <CollectorPreviewCards avatar={avatar} />
      <ConditionsCard />
    </View>
  );

  return (
    <View
      style={[
        styles.root,
        {
          paddingHorizontal: horizontalPadding,
          paddingVertical: isMobile ? 40 : 64,
        },
      ]}
    >
      <LinearGradient
        colors={["rgba(47,107,255,0)", "rgba(47,107,255,0.10)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {isDesktop ? (
        <View style={[styles.inner, { flexDirection: "row", gap: 48 }]}>
          <View style={{ flex: 1.7 }}>
            {art}
            {features}
          </View>
          <View
            style={{
              flex: 1,
              justifyContent: "space-between",
              alignItems: "flex-end",
            }}
          >
            {heading}
            {cards}
          </View>
        </View>
      ) : (
        <View style={[styles.inner, { gap: 28 }]}>
          {heading}
          {art}
          {cards}
          {features}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: "100%",
    backgroundColor: landingColors.bgTrust,
    overflow: "hidden",
  },
  inner: {
    width: "100%",
    maxWidth: 1280,
    alignSelf: "center",
  },
  artFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  artGlow: {
    textShadowColor: landingColors.neonTrust,
    textShadowRadius: 30,
    textShadowOffset: { width: 0, height: 0 },
  },
  features: {
    borderTopWidth: 1,
    borderTopColor: landingColors.lineLight,
    marginTop: 8,
  },
  feature: {
    borderColor: landingColors.lineLight,
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 16,
  },
  fIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  fTitle: {
    fontFamily: landingFonts.display,
    fontSize: 16,
    lineHeight: 20,
    color: landingColors.white,
  },
  fText: {
    fontFamily: landingFonts.body,
    fontSize: 11,
    lineHeight: 16,
    color: landingColors.muted,
    marginTop: 6,
    maxWidth: 220,
  },
  neonOuter: {
    borderRadius: 18,
    padding: 2,
    backgroundColor: "#0A1A5C",
    borderWidth: 1.5,
    borderColor: landingColors.neonTrust,
    ...createGlowStyle(landingColors.neonTrust, 16, 0.7),
  },
  panel: {
    borderRadius: 14,
    backgroundColor: landingColors.panel,
    padding: 14,
    gap: 10,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 2,
  },
  avatarRing: {
    padding: 2,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: landingColors.cyan,
    ...createGlowStyle(landingColors.cyan, 8, 0.6),
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },
  avatarFallback: {
    backgroundColor: "#12204D",
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontFamily: landingFonts.display,
    fontSize: 15,
    color: landingColors.white,
  },
  starsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginTop: 4,
  },
  rating: {
    fontFamily: landingFonts.body,
    fontSize: 13,
    color: landingColors.white,
    marginLeft: 8,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 6,
  },
  metaTxt: {
    fontFamily: landingFonts.body,
    fontSize: 12,
    color: "#C9D3E6",
  },
  stateHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 2,
  },
  stateTitle: {
    fontFamily: landingFonts.display,
    fontSize: 15,
    color: landingColors.white,
  },
  stateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stateLabel: {
    fontFamily: landingFonts.body,
    fontSize: 12,
    color: "#C9D3E6",
  },
  pill: {
    width: 92,
    alignItems: "center",
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  pillTxt: {
    fontFamily: landingFonts.display,
    fontSize: 11,
  },
});
