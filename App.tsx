import React, { useMemo } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { ActivityIndicator, ScrollView, View } from "react-native";
import { useFonts } from "expo-font";
import {
  Orbitron_900Black,
  Orbitron_700Bold,
} from "@expo-google-fonts/orbitron";
import {
  Montserrat_400Regular,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from "@expo-google-fonts/montserrat";
import { crearDependenciasAuth } from "./src/di/crearDependenciasAuth";
import { DependenciasAuthProvider } from "./src/features/auth/presentation/DependenciasAuth";
import { AuthNavigator } from "./src/navigation/AuthNavigator";
import { colors } from "./src/theme/tokens";
import Hero from "./src/components/landing/Hero";
import MissionVision from "./src/components/landing/MissionVision";
import ExploreUniverse from "./src/components/landing/ExploreUniverse";
import TrustSection from "./src/components/landing/TrustSection";
import PlatformSection from "./src/components/landing/PlatformSection";
import SellSection from "./src/components/landing/SellSection";
import JoinFooter from "./src/components/landing/JoinFooter";


export default function App() {
  const [fontsLoaded] = useFonts({
    Orbitron_900Black,
    Orbitron_700Bold,
    Montserrat_400Regular,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  const dependenciasAuth = useMemo(() => crearDependenciasAuth(), []);

  if (!fontsLoaded) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  // 👇 MODO PRUEBA DE LANDING: solo muestra el Hero
  return (
    <SafeAreaProvider>
      <ScrollView style={{ flex: 1, backgroundColor: "#070A12" }}>
        <Hero 
        cardImage={require("./assets/charizard.png")} 
        logo = {require("./assets/logo.png")}
        />
        <MissionVision background={require("./assets/fondo.png")} />
         <ExploreUniverse screenshot={require("./assets/explora-universo.png")} />
         <TrustSection
              illustration={require("./assets/confianza-escudo.png")}
              avatar={require("./assets/avatar-goku.png")} // opcional
            />
          <PlatformSection
            featureImages={[
            require("./assets/platformsection/deseos.png"),
            require("./assets/platformsection/precio.png"),
            require("./assets/platformsection/articulo.png"),
            require("./assets/platformsection/colecciones.png"),
            require("./assets/platformsection/tcg.png"),
            require("./assets/platformsection/geek.png"),
              ]}
            banners={[
            require("./assets/platformsection/videojuego.png"),
            require("./assets/platformsection/comunidad.png"),
            require("./assets/platformsection/cartas.png"),
              ]}
            />
            <SellSection image={require("./assets/vende-tienda.png")} />
            <JoinFooter
              background={require("./assets/unete-bg.png")}
              logo={require("./assets/logo.png")} // el mismo logo del Hero
              onExplore={() => { /* navegar al marketplace */ }}
            />
         
      </ScrollView>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );


  // 👇 Tu app original (descomenta cuando termines la landing)
  // return (
  //   <SafeAreaProvider>
  //     <DependenciasAuthProvider dependencias={dependenciasAuth}>
  //       <NavigationContainer>
  //         <AuthNavigator />
  //         <StatusBar style="light" />
  //       </NavigationContainer>
  //     </DependenciasAuthProvider>
  //   </SafeAreaProvider>
  // );
}