// src/components/landing/LandingScreen.tsx
import React from "react";
import { ScrollView } from "react-native";
import Hero from "./Hero";
import MissionVision from "./MissionVision";
import ExploreUniverse from "./ExploreUniverse";
import TrustSection from "./TrustSection";
import PlatformSection from "./PlatformSection";
import SellSection from "./SellSection";
import JoinFooter from "./JoinFooter";

type Props = {
  /** Se llama al pulsar "Iniciar Sesión" */
  onLogin?: () => void;
  /** Se llama al pulsar "Explorar Colección" y "Explorar ahora" */
  onExplore?: () => void;
  /** Se llama al pulsar "Publicar un Artículo" */
  onPublish?: () => void;
};

export default function LandingScreen({
  onLogin,
  onExplore,
  onPublish,
}: Props) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#070A12" }}>
      <Hero
        cardImage={require("../../../assets/charizard.png")}
        logo={require("../../../assets/logo.png")}
      />
      <MissionVision background={require("../../../assets/fondo.png")} />
      <ExploreUniverse
        screenshot={require("../../../assets/explora-universo.png")}
      />
      <TrustSection
        illustration={require("../../../assets/confianza-escudo.png")}
        avatar={require("../../../assets/avatar-goku.png")}
      />
      <PlatformSection
        featureImages={[
          require("../../../assets/deseos.png"),
          require("../../../assets/precio.png"),
          require("../../../assets/articulo.png"),
          require("../../../assets/colecciones.png"),
          require("../../../assets/tcg.png"),
          require("../../../assets/geek.png"),
        ]}
        banners={[
          require("../../../assets/videojuego.png"),
          require("../../../assets/comunidad.png"),
          require("../../../assets/cartas.png"),
        ]}
      />
      <SellSection image={require("../../../assets/vende-tienda.png")} />
      <JoinFooter
        background={require("../../../assets/unete-bg.png")}
        logo={require("../../../assets/logo.png")}
      />
    </ScrollView>
  );
}
