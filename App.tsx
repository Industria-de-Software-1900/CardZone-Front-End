import React, { useMemo, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { ActivityIndicator, View } from "react-native";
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
import LandingScreen from "./src/components/landing/LandingScreen";

export default function App() {
  // La landing se muestra primero; al pulsar un botón se entra a la app
  const [mostrarLanding, setMostrarLanding] = useState(true);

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

  if (mostrarLanding) {
    return (
      <SafeAreaProvider>
        <LandingScreen
          onLogin={() => setMostrarLanding(false)}
          onExplore={() => setMostrarLanding(false)}
          onPublish={() => setMostrarLanding(false)}
        />
        <StatusBar style="light" />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <DependenciasAuthProvider dependencias={dependenciasAuth}>
        <NavigationContainer>
          <AuthNavigator />
          <StatusBar style="light" />
        </NavigationContainer>
      </DependenciasAuthProvider>
    </SafeAreaProvider>
  );
}
