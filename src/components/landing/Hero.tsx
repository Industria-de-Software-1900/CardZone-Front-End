// src/components/landing/Hero.tsx
import React from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  ImageSourcePropType,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  useFonts,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import { SpaceMono_400Regular } from '@expo-google-fonts/space-mono';
import { InstrumentSerif_400Regular_Italic } from '@expo-google-fonts/instrument-serif';

/* ------------------------------ Tokens ------------------------------ */
const C = {
  bg: '#070A12',
  white: '#FFFFFF',
  muted: '#8A93A6',
  cyan: '#22D3EE',
  blue: '#0A8CFF',
  neon: '#3B7BFF',
  violet: '#8B5CF6',
  border: 'rgba(255,255,255,0.14)',
};
const F = {
  display: 'SpaceGrotesk_700Bold',
  body: 'SpaceGrotesk_500Medium',
  mono: 'SpaceMono_400Regular',
  serif: 'InstrumentSerif_400Regular_Italic',
};
const NAV = ['Inicio', 'Explorar', 'Publicar', 'Comunidad'];
const CHIPS: { label: string; icon: React.ReactNode }[] = [
  { label: 'Videojuegos\nretro', icon: <MaterialCommunityIcons name="controller-classic-outline" size={22} color={C.white} /> },
  { label: 'TCG', icon: <MaterialCommunityIcons name="cards-outline" size={22} color={C.white} /> },
  { label: 'Artículos\ngeek', icon: <Ionicons name="star-outline" size={22} color={C.white} /> },
];

type HeroProps = {
  /** Imagen de la carta (PNG con esquinas redondeadas). Ej: require('../../../assets/charizard.png') */
  cardImage?: ImageSourcePropType;
  /** Logo opcional. Si no se pasa, se renderiza el wordmark en texto. */
  logo?: ImageSourcePropType;
  onExplore?: () => void;
  onPublish?: () => void;
  onLogin?: () => void;
};

/* ------------------------------ Hero ------------------------------ */
export default function Hero({ cardImage, logo, onExplore, onPublish, onLogin }: HeroProps) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;
  const isMobile = width < 640;

  const [loaded] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
    SpaceMono_400Regular,
    InstrumentSerif_400Regular_Italic,
  });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  const pad = isDesktop ? 64 : isMobile ? 20 : 40;
  const h1 = isDesktop ? Math.min(60, width * 0.042) : isMobile ? 34 : 46;

  return (
    <View style={[s.root, { minHeight: isDesktop ? 720 : undefined }]}>
      {/* Resplandor de fondo */}
      <LinearGradient
        colors={['rgba(139,92,246,0)', 'rgba(139,92,246,0.22)']}
        start={{ x: 0.3, y: 0.3 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* ----------------------------- Navbar ----------------------------- */}
      <View style={[s.nav, { paddingHorizontal: pad }]}>
        <Logo logo={logo} size={isMobile ? 22 : 28} />
        {isDesktop ? (
          <View style={s.navRight}>
            {NAV.map((n) => (
              <Pressable key={n}>
                <Text style={s.navLink}>{n}</Text>
              </Pressable>
            ))}
            <Pressable style={s.loginBtn} onPress={onLogin}>
              <Text style={s.loginTxt}>Iniciar Sesión</Text>
            </Pressable>
          </View>
        ) : (
          <View style={s.navRight}>
            <Pressable style={[s.loginBtn, { paddingHorizontal: 14 }]} onPress={onLogin}>
              <Text style={s.loginTxt}>Iniciar Sesión</Text>
            </Pressable>
            <Ionicons name="menu" size={28} color={C.white} />
          </View>
        )}
      </View>

      {/* ----------------------------- Contenido ----------------------------- */}
      <View
        style={[
          s.content,
          {
            paddingHorizontal: pad,
            flexDirection: isDesktop ? 'row' : 'column',
            alignItems: isDesktop ? 'center' : 'stretch',
          },
        ]}
      >
        {/* Texto */}
        <View style={{ flex: isDesktop ? 1 : undefined, maxWidth: 620, paddingTop: isDesktop ? 0 : 24 }}>
          <View style={s.eyebrowRow}>
            <View style={s.dot} />
            <Text style={[s.eyebrow, isMobile && { fontSize: 10, letterSpacing: 1.5 }]}>
              TCG · VIDEOJUEGOS · COLECCIONABLES
            </Text>
          </View>

          <Text style={[s.h1, { fontSize: h1, lineHeight: h1 * 1.25 }]}>Tu Colección, Tu Comunidad</Text>
          <Text style={[s.h1, { fontSize: h1, lineHeight: h1 * 1.25 }]}>
            Tu próxima.{' '}
            <Text style={[s.accent, { fontSize: h1 * 1.05 }]}>Gran Adquisición.</Text>
          </Text>

          <Text style={[s.sub, { fontSize: isMobile ? 15 : 17 }]}>
            Donde los coleccionistas compran, venden e intercambian sus cartas y juegos con confianza.
          </Text>

          <View style={[s.ctaRow, isMobile && { flexDirection: 'column', alignItems: 'stretch' }]}>
            <Pressable style={s.primary} onPress={onExplore}>
              <Text style={s.primaryTxt}>Explorar{'\n'}Colección</Text>
              <Ionicons name="arrow-up-outline" size={14} color={C.white} style={{ transform: [{ rotate: '45deg' }] }} />
            </Pressable>
            <Pressable style={s.secondary} onPress={onPublish}>
              <Text style={s.secondaryTxt}>Publicar{'\n'}un Artículo</Text>
              <Ionicons name="arrow-up-outline" size={14} color={C.white} />
            </Pressable>
          </View>
        </View>

        {/* Visual */}
        <View style={{ flex: isDesktop ? 1 : undefined, marginTop: isDesktop ? 0 : 48 }}>
          <CardShowcase width={width} isDesktop={isDesktop} isMobile={isMobile} cardImage={cardImage} />
        </View>
      </View>

      {/* Scroll hint */}
      {isDesktop && (
        <View style={[s.scroll, { left: pad - 8 }]}>
          <View style={s.scrollLine} />
          <Text style={s.scrollTxt}>SCROLL TO EXPLORE</Text>
        </View>
      )}
    </View>
  );
}

/* ------------------------------ Logo ------------------------------ */
function Logo({ logo, size }: { logo?: ImageSourcePropType; size: number }) {
  if (logo) return <Image source={logo} style={{ width: size * 4, height: size * 1.6 }} resizeMode="contain" />;
  return (
    <View>
      <Ionicons name="flash" size={size * 0.9} color={C.white} style={{ alignSelf: 'center', marginBottom: -4 }} />
      <Text style={{ fontFamily: F.display, fontSize: size, letterSpacing: -0.5, color: C.white }}>
        CARD<Text style={{ color: C.cyan }}>ZONE</Text>
      </Text>
    </View>
  );
}

/* ------------------------------ Carta + pedestal ------------------------------ */
function CardShowcase({
  width, isDesktop, isMobile, cardImage,
}: { width: number; isDesktop: boolean; isMobile: boolean; cardImage?: ImageSourcePropType }) {
  const stage = isDesktop ? Math.min(560, width * 0.42) : Math.min(420, width - 40);
  const cardW = stage * 0.5;
  const cardH = cardW * 1.4;

  return (
    <View style={{ width: stage, height: stage * 1.05, alignSelf: 'center' }}>
      {/* Pedestal */}
      <View style={[s.padOuter, { width: stage * 0.86, height: stage * 0.2, bottom: stage * 0.08, left: stage * 0.07 }]} />
      <View style={[s.padMid, { width: stage * 0.74, height: stage * 0.15, bottom: stage * 0.11, left: stage * 0.13 }]} />
      <LinearGradient
        colors={['#1B1F5E', '#0B0E2A']}
        style={[s.padTop, { width: stage * 0.62, height: stage * 0.11, bottom: stage * 0.135, left: stage * 0.19 }]}
      />

      {/* Carta */}
      {cardImage ? (
        // La imagen ya incluye carta + marco + cristales: se muestra sola
        <Image
          source={cardImage}
          resizeMode="contain"
          style={{
            position: 'absolute',
            width: stage,
            height: stage * 0.95,
            left: 0,
            bottom: stage * 0.17,
          }}
        />
      ) : (
        <View
          style={[
            s.cardFrame,
            {
              width: cardW, height: cardH,
              left: (stage - cardW) / 2 - stage * 0.02,
              bottom: stage * 0.19,
              transform: [{ perspective: 1200 }, { rotateY: '-9deg' }],
            },
          ]}
        >
          <LinearGradient colors={['#FF8A2B', '#B3260E', '#3A0C08']} style={[s.cardImg, s.cardFallback]}>
            <Text style={s.fbName}>Charizard V</Text>
            <Text style={s.fbHint}>Agrega tu imagen en la prop cardImage</Text>
          </LinearGradient>
        </View>
      )}

      
      </View>
    
  );
}

/* ------------------------------ Estilos ------------------------------ */
const glow = (color: string, radius: number, opacity = 0.9) =>
  ({ shadowColor: color, shadowOpacity: opacity, shadowRadius: radius, shadowOffset: { width: 0, height: 0 }, elevation: 12 } as const);

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg, overflow: 'hidden', paddingBottom: 56 },

  nav: { height: 88, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  navRight: { flexDirection: 'row', alignItems: 'center', gap: 28 },
  navLink: { fontFamily: F.body, fontSize: 13, color: C.muted },
  loginBtn: { backgroundColor: C.cyan, paddingHorizontal: 22, paddingVertical: 11, borderRadius: 999 },
  loginTxt: { fontFamily: F.body, fontSize: 13, color: '#04121A' },

  content: { flex: 1, gap: 24, paddingTop: 24 },

  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 28 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.cyan },
  eyebrow: { fontFamily: F.mono, fontSize: 12, letterSpacing: 2.5, color: '#B8C0D0' },

  h1: { fontFamily: F.display, color: C.white, letterSpacing: -2.2 },
  accent: { fontFamily: F.serif, color: C.cyan, letterSpacing: 0 },
  sub: { fontFamily: F.body, color: C.muted, lineHeight: 26, marginTop: 28, maxWidth: 440 },

  ctaRow: { flexDirection: 'row', gap: 14, marginTop: 36, alignItems: 'center' },
  primary: {
    backgroundColor: C.blue, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 14, paddingVertical: 12, paddingHorizontal: 18, borderRadius: 4,
  },
  primaryTxt: { fontFamily: F.body, fontSize: 11, color: C.white, lineHeight: 14 },
  secondary: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14,
    paddingVertical: 12, paddingHorizontal: 18, borderRadius: 4,
    borderWidth: 1, borderColor: C.border, backgroundColor: 'rgba(255,255,255,0.03)',
  },
  secondaryTxt: { fontFamily: F.body, fontSize: 11, color: C.white, lineHeight: 14 },

  scroll: { position: 'absolute', bottom: 28, flexDirection: 'row', alignItems: 'center', gap: 10 },
  scrollLine: { width: 2, height: 30, backgroundColor: C.neon },
  scrollTxt: { fontFamily: F.mono, fontSize: 9, letterSpacing: 1.5, color: C.muted },

  // Pedestal
  padOuter: {
    position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(59,123,255,0.12)',
    borderWidth: 3, borderColor: '#2F6BFF', ...glow(C.neon, 26),
  },
  padMid: { position: 'absolute', borderRadius: 999, backgroundColor: '#0A0D22', borderWidth: 2, borderColor: C.violet, ...glow(C.violet, 14, 0.8) },
  padTop: { position: 'absolute', borderRadius: 999, borderWidth: 1.5, borderColor: C.cyan, ...glow(C.cyan, 10, 0.7) },

  // Carta
  cardFrame: {
    position: 'absolute', borderRadius: 14, padding: 4, backgroundColor: '#0B1030',
    borderWidth: 3, borderColor: '#4C8DFF', ...glow(C.neon, 34),
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 0 60px rgba(59,123,255,0.65), 0 0 120px rgba(139,92,246,0.35)' } as object) : null),
  },
  cardImg: { flex: 1, borderRadius: 9 },
  cardFallback: { alignItems: 'center', justifyContent: 'center', padding: 12 },
  fbName: { fontFamily: F.display, fontSize: 22, color: C.white },
  fbHint: { fontFamily: F.mono, fontSize: 9, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: 8 },

  // Chips
  chipTop: {
    position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 12, paddingHorizontal: 16, borderRadius: 16,
    backgroundColor: 'rgba(14,18,46,0.92)', borderWidth: 1.5, borderColor: '#5B6CFF', ...glow(C.neon, 14, 0.6),
  },
  chipTopTxt: { fontFamily: F.display, fontSize: 15, color: C.white },
  chipCol: { position: 'absolute', gap: 14, alignItems: 'flex-end' },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minWidth: 150,
    paddingVertical: 12, paddingHorizontal: 14, borderRadius: 16,
    backgroundColor: 'rgba(14,18,46,0.92)', borderWidth: 1.5, borderColor: '#7A5CFF', ...glow(C.violet, 14, 0.6),
  },
  chipIcon: {
    width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(139,92,246,0.35)', borderWidth: 1, borderColor: 'rgba(168,140,255,0.6)',
  },
  chipTxt: { fontFamily: F.display, fontSize: 12, color: C.white, lineHeight: 15 },
});