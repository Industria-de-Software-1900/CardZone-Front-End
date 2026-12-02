import type { ImageSourcePropType } from "react-native";

export interface LandingAssets {
  heroCard: ImageSourcePropType;
  logo: ImageSourcePropType;
  missionBackground: ImageSourcePropType;
  exploreScreenshot: ImageSourcePropType;
  trustIllustration: ImageSourcePropType;
  trustAvatar: ImageSourcePropType;
  platformFeatures: ImageSourcePropType[];
  platformBanners: ImageSourcePropType[];
  sellStore: ImageSourcePropType;
  joinBackground: ImageSourcePropType;
}

export const LANDING_ASSETS: LandingAssets = {
  heroCard: require("../../../../../assets/charizard.png"),
  logo: require("../../../../../assets/logo.png"),
  missionBackground: require("../../../../../assets/fondo.png"),
  exploreScreenshot: require("../../../../../assets/explora-universo.png"),
  trustIllustration: require("../../../../../assets/confianza-escudo.png"),
  trustAvatar: require("../../../../../assets/avatar-goku.png"),
  platformFeatures: [
    require("../../../../../assets/platformsection/deseos.png"),
    require("../../../../../assets/platformsection/precio.png"),
    require("../../../../../assets/platformsection/articulo.png"),
    require("../../../../../assets/platformsection/colecciones.png"),
    require("../../../../../assets/platformsection/tcg.png"),
    require("../../../../../assets/platformsection/geek.png"),
  ],
  platformBanners: [
    require("../../../../../assets/platformsection/videojuego.png"),
    require("../../../../../assets/platformsection/comunidad.png"),
    require("../../../../../assets/platformsection/cartas.png"),
  ],
  sellStore: require("../../../../../assets/vende-tienda.png"),
  joinBackground: require("../../../../../assets/unete-bg.png"),
};

