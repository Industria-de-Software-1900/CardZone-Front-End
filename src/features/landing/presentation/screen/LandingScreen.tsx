import React from "react";
import { ScrollView } from "react-native";
import { ExploreUniverse } from "../components/ExploreUniverse";
import { Hero } from "../components/Hero";
import { JoinFooter } from "../components/JoinFooter";
import { MissionVision } from "../components/MissionVision";
import { PlatformSection } from "../components/PlatformSection";
import { SellSection } from "../components/SellSection";
import { TrustSection } from "../components/TrustSection";

interface Props {
  /** "Iniciar Sesión" del encabezado. */
  onLogin?: () => void;
  /** "Explorar Colección" y "Explorar ahora". */
  onExplore?: () => void;
  /** "Publicar un Artículo". */
  onPublish?: () => void;
}

/** Landing page: presentación de CardZone (Hero → Misión → Explora → Confianza → Plataforma → Vende → Únete). */
export function LandingScreen({ onLogin, onExplore, onPublish }: Props) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#070A12" }}>
      <Hero
        cardImage={require("../../../../../assets/landing/charizard.png")}
        logo={require("../../../../../assets/landing/logo.png")}
        onLogin={onLogin}
        onExplore={onExplore}
        onPublish={onPublish}
      />
      <MissionVision
        background={require("../../../../../assets/landing/fondo.png")}
      />
      <ExploreUniverse
        screenshot={require("../../../../../assets/landing/explora-universo.png")}
      />
      <TrustSection
        illustration={require("../../../../../assets/landing/confianza-escudo.png")}
        avatar={require("../../../../../assets/landing/avatar-goku.png")}
      />
      <PlatformSection
        featureImages={[
          require("../../../../../assets/landing/deseos.png"),
          require("../../../../../assets/landing/precio.png"),
          require("../../../../../assets/landing/articulo.png"),
          require("../../../../../assets/landing/colecciones.png"),
          require("../../../../../assets/landing/tcg.png"),
          require("../../../../../assets/landing/geek.png"),
        ]}
        banners={[
          require("../../../../../assets/landing/videojuego.png"),
          require("../../../../../assets/landing/comunidad.png"),
          require("../../../../../assets/landing/cartas.png"),
        ]}
      />
      <SellSection
        image={require("../../../../../assets/landing/vende-tienda.png")}
      />
      <JoinFooter
        background={require("../../../../../assets/landing/unete-bg.png")}
        logo={require("../../../../../assets/landing/logo.png")}
        onExplore={onExplore}
      />
    </ScrollView>
  );
}
