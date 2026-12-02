import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useRef } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import type { AuthStackParamList } from "../../../../navigation/types";
import type { LandingSectionId } from "../../domain/landingContent";
import { LANDING_ASSETS, type LandingAssets } from "../assets/landingAssets";
import { ExploreUniverseSection } from "../components/ExploreUniverseSection";
import { HeroSection } from "../components/HeroSection";
import { JoinFooterSection } from "../components/JoinFooterSection";
import { MissionVisionSection } from "../components/MissionVisionSection";
import { PlatformSection } from "../components/PlatformSection";
import { SellSection } from "../components/SellSection";
import { TrustSection } from "../components/TrustSection";
import { landingColors } from "../theme/landingTokens";

type Props = NativeStackScreenProps<AuthStackParamList, "Landing"> & {
  assets?: LandingAssets;
};

/**
 * Pantalla principal de Landing Page de CardZone.
 * Compone las secciones informativas y conecta los CTAs con Registro e Inicio de Sesión.
 */
export function LandingScreen({ navigation, assets = LANDING_ASSETS }: Props) {
  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const sectionOffsets = useRef<Record<LandingSectionId, number>>({
    inicio: 0,
    explorar: 0,
    publicar: 0,
    comunidad: 0,
  });

  const registrarOffset = useCallback(
    (section: LandingSectionId, y: number) => {
      sectionOffsets.current[section] = y;
    },
    [],
  );

  const irASeccion = useCallback((section: LandingSectionId) => {
    const y = sectionOffsets.current[section] ?? 0;
    scrollRef.current?.scrollTo({ y, animated: true });
  }, []);

  const irARegistro = useCallback(() => {
    navigation.navigate("Registro");
  }, [navigation]);

  const irALogin = useCallback(() => {
    navigation.navigate("Login");
  }, [navigation]);

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <View onLayout={(e) => registrarOffset("inicio", e.nativeEvent.layout.y)}>
        <HeroSection
          cardImage={assets.heroCard}
          logo={assets.logo}
          onExplore={() => irASeccion("explorar")}
          onPublish={irARegistro}
          onRegister={irARegistro}
          onLogin={irALogin}
          onNavigateSection={irASeccion}
        />
      </View>

      <MissionVisionSection background={assets.missionBackground} />

      <View
        onLayout={(e) => registrarOffset("explorar", e.nativeEvent.layout.y)}
      >
        <ExploreUniverseSection screenshot={assets.exploreScreenshot} />
      </View>

      <TrustSection
        illustration={assets.trustIllustration}
        avatar={assets.trustAvatar}
      />

      <PlatformSection
        featureImages={assets.platformFeatures}
        banners={assets.platformBanners}
      />

      <View
        onLayout={(e) => registrarOffset("publicar", e.nativeEvent.layout.y)}
      >
        <SellSection image={assets.sellStore} />
      </View>

      <View
        onLayout={(e) => registrarOffset("comunidad", e.nativeEvent.layout.y)}
      >
        <JoinFooterSection
          background={assets.joinBackground}
          logo={assets.logo}
          onRegister={irARegistro}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: landingColors.bgDark,
  },
});
