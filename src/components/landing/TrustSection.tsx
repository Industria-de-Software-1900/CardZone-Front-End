// src/components/landing/TrustSection.tsx
import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  useWindowDimensions,
  ImageSourcePropType,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Asset } from "expo-asset";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import {
  useFonts,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold,
} from "@expo-google-fonts/space-grotesk";
import { InstrumentSerif_400Regular_Italic } from "@expo-google-fonts/instrument-serif";

const C = {
  bg: "#080B13",
  white: "#FFFFFF",
  muted: "#8A93A6",
  cyan: "#22D3EE",
  neon: "#2F6BFF",
  line: "rgba(255,255,255,0.12)",
  panel: "#070B1E",
};
const F = {
  display: "SpaceGrotesk_700Bold",
  body: "SpaceGrotesk_500Medium",
  serif: "InstrumentSerif_400Regular_Italic",
};

const FEATURES = [
  {
    title: "Zona Protegida",
    text: "Una propuesta para aportar confianza a las transacciones mediante un proceso de pago y entrega claras y mecanismos para atender posibles inconvenientes.",
    icon: (
      <Ionicons name="shield-checkmark-outline" size={16} color="#C9B6FF" />
    ),
    tint: "rgba(139,92,246,0.28)",
  },
  {
    title: "Estados claros y estandarizados",
    text: "Desde artículos nuevos hasta piezas con señales de uso, las condiciones definidas ayudan a comparar publicaciones y saber qué esperar de cada producto.",
    icon: <Ionicons name="layers-outline" size={16} color="#9FD8FF" />,
    tint: "rgba(34,140,230,0.25)",
  },
  {
    title: "Reputación y Calificaciones",
    text: "Conoce la experiencia de otros compradores, consulta las valoraciones de los vendedores y toma decisiones con más información antes de realizar una compra.",
    icon: <Ionicons name="star-outline" size={16} color="#9FD8FF" />,
    tint: "rgba(34,140,230,0.25)",
  },
];

const STATES = [
  {
    label: "Nuevo",
    pill: "Nuevo",
    fg: "#7CFFB0",
    bg: "rgba(16,185,90,0.25)",
    bd: "#22C55E",
  },
  {
    label: "Excelente",
    pill: "Excelente",
    fg: "#9FD0FF",
    bg: "rgba(37,99,235,0.35)",
    bd: "#3B82F6",
  },
  {
    label: "Bueno",
    pill: "Bueno",
    fg: "#FFD27A",
    bg: "rgba(217,119,6,0.3)",
    bd: "#F59E0B",
  },
  {
    label: "Aceptable",
    pill: "Aceptable",
    fg: "#C9B6FF",
    bg: "rgba(124,58,237,0.35)",
    bd: "#8B5CF6",
  },
];

type Props = {
  /** Ilustración del escudo con cartas. Ej: require('../../../assets/confianza-escudo.png') */
  illustration?: ImageSourcePropType;
  /** Foto de perfil del coleccionista de ejemplo */
  avatar?: ImageSourcePropType;
};

export default function TrustSection({ illustration, avatar }: Props) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;
  const isMobile = width < 640;

  const [loaded] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
    InstrumentSerif_400Regular_Italic,
  });
  if (!loaded) return null;

  const pad = isDesktop ? 64 : isMobile ? 20 : 40;
  const title = isDesktop ? 52 : isMobile ? 34 : 44;

  // Proporción original de la ilustración. Fallback 1.6
  let ratio = 1.6;
  try {
    if (typeof illustration === "number") {
      const a = Asset.fromModule(illustration);
      if (a.width && a.height) ratio = a.width / a.height;
    } else if (
      illustration &&
      !Array.isArray(illustration) &&
      (illustration as { width: number; height: number }).width &&
      (illustration as { width: number; height: number }).height
    ) {
      ratio =
        (illustration as { width: number; height: number }).width /
        (illustration as { width: number; height: number }).height;
    }
  } catch {
    // usa el fallback
  }

  const heading = (
    <View style={{ alignItems: isDesktop ? "flex-end" : "flex-start" }}>
      <Text style={[s.title, { fontSize: title, lineHeight: title * 1.15 }]}>
        Colecciona con
      </Text>
      <Text
        style={[
          s.titleAccent,
          { fontSize: title * 1.12, lineHeight: title * 1.2 },
        ]}
      >
        Confianza
      </Text>
    </View>
  );

  const art = (
    <View
      style={{
        width: "100%",
        aspectRatio: ratio,
        maxHeight: isDesktop ? 420 : undefined,
      }}
    >
      {illustration ? (
        <Image
          source={illustration}
          resizeMode="contain"
          style={{ width: "100%", height: "100%" }}
        />
      ) : (
        <View style={s.artFallback}>
          <MaterialCommunityIcons
            name="shield-lock"
            size={isMobile ? 120 : 170}
            color={C.cyan}
            style={s.artGlow}
          />
        </View>
      )}
    </View>
  );

  const features = (
    <View style={[s.features, { flexDirection: isDesktop ? "row" : "column" }]}>
      {FEATURES.map((f, i) => (
        <View
          key={f.title}
          style={[
            s.feature,
            isDesktop
              ? {
                  flex: 1,
                  borderLeftWidth: 1,
                  borderRightWidth: i === FEATURES.length - 1 ? 1 : 0,
                  minHeight: 190,
                }
              : { borderTopWidth: i === 0 ? 0 : 1, paddingVertical: 20 },
          ]}
        >
          <View style={[s.fIcon, { backgroundColor: f.tint }]}>{f.icon}</View>
          <Text style={[s.fTitle, { marginTop: isDesktop ? 40 : 14 }]}>
            {f.title}
          </Text>
          <Text style={s.fText}>{f.text}</Text>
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
      {/* Perfil */}
      <View style={s.neonOuter}>
        <View style={s.panel}>
          <View style={s.profileRow}>
            <View style={s.avatarRing}>
              {avatar ? (
                <Image source={avatar} style={s.avatar} />
              ) : (
                <View style={[s.avatar, s.avatarFallback]}>
                  <Ionicons name="person" size={32} color="#9FD8FF" />
                </View>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>ColeccionistaHN</Text>
              <View style={s.starsRow}>
                {[0, 1, 2, 3].map((i) => (
                  <Ionicons key={i} name="star" size={14} color="#3B9BFF" />
                ))}
                <Ionicons name="star-half" size={14} color="#3B9BFF" />
                <Text style={s.rating}>4.9</Text>
              </View>
            </View>
          </View>
          <View style={s.metaRow}>
            <Ionicons
              name="shield-checkmark-outline"
              size={16}
              color={C.cyan}
            />
            <Text style={s.metaTxt}>Miembro verificado</Text>
          </View>
          <View style={s.metaRow}>
            <Ionicons name="people-outline" size={16} color={C.cyan} />
            <Text style={s.metaTxt}>120+ calificaciones</Text>
          </View>
        </View>
      </View>

      {/* Estado del artículo */}
      <View style={s.neonOuter}>
        <View style={s.panel}>
          <View style={s.stateHeader}>
            <MaterialCommunityIcons
              name="cube-outline"
              size={20}
              color={C.cyan}
            />
            <Text style={s.stateTitle}>Estado del artículo</Text>
          </View>
          {STATES.map((st) => (
            <View key={st.label} style={s.stateRow}>
              <Text style={s.stateLabel}>{st.label}</Text>
              <View
                style={[s.pill, { backgroundColor: st.bg, borderColor: st.bd }]}
              >
                <Text style={[s.pillTxt, { color: st.fg }]}>{st.pill}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <View
      style={[
        s.root,
        { paddingHorizontal: pad, paddingVertical: isMobile ? 40 : 64 },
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
        <View style={[s.inner, { flexDirection: "row", gap: 48 }]}>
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
        <View style={[s.inner, { gap: 28 }]}>
          {heading}
          {art}
          {cards}
          {features}
        </View>
      )}
    </View>
  );
}

const glow = (color: string, r: number, o = 0.7) =>
  ({
    shadowColor: color,
    shadowOpacity: o,
    shadowRadius: r,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  }) as const;

const s = StyleSheet.create({
  root: { width: "100%", backgroundColor: C.bg, overflow: "hidden" },
  inner: { width: "100%", maxWidth: 1280, alignSelf: "center" },

  title: { fontFamily: F.display, color: C.white, letterSpacing: -1.8 },
  titleAccent: { fontFamily: F.serif, color: C.cyan },

  artFallback: { flex: 1, alignItems: "center", justifyContent: "center" },
  artGlow: {
    textShadowColor: C.neon,
    textShadowRadius: 30,
    textShadowOffset: { width: 0, height: 0 },
  },

  features: { borderTopWidth: 1, borderTopColor: C.line, marginTop: 8 },
  feature: {
    borderColor: C.line,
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
    fontFamily: F.display,
    fontSize: 16,
    lineHeight: 20,
    color: C.white,
  },
  fText: {
    fontFamily: F.body,
    fontSize: 11,
    lineHeight: 16,
    color: C.muted,
    marginTop: 6,
    maxWidth: 220,
  },

  neonOuter: {
    borderRadius: 18,
    padding: 2,
    backgroundColor: "#0A1A5C",
    borderWidth: 1.5,
    borderColor: C.neon,
    ...glow(C.neon, 16),
  },
  panel: { borderRadius: 14, backgroundColor: C.panel, padding: 14, gap: 10 },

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
    borderColor: C.cyan,
    ...glow(C.cyan, 8, 0.6),
  },
  avatar: { width: 58, height: 58, borderRadius: 29 },
  avatarFallback: {
    backgroundColor: "#12204D",
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontFamily: F.display, fontSize: 15, color: C.white },
  starsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginTop: 4,
  },
  rating: { fontFamily: F.body, fontSize: 13, color: C.white, marginLeft: 8 },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 6,
  },
  metaTxt: { fontFamily: F.body, fontSize: 12, color: "#C9D3E6" },

  stateHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 2,
  },
  stateTitle: { fontFamily: F.display, fontSize: 15, color: C.white },
  stateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stateLabel: { fontFamily: F.body, fontSize: 12, color: "#C9D3E6" },
  pill: {
    width: 92,
    alignItems: "center",
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  pillTxt: { fontFamily: F.display, fontSize: 11 },
});
