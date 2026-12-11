import React, { useMemo } from "react";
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
import { crearDependenciasPublicar } from "./src/di/crearDependenciasPublicar";
import { DependenciasAuthProvider } from "./src/features/auth/presentation/DependenciasAuth";
import { DependenciasPublicarProvider } from "./src/features/publicar/presentation/DependenciasPublicar";
import { AuthStateProvider } from "./src/core/auth/AuthStateContext";
import { AuthNavigator } from "./src/navigation/AuthNavigator";
import { colors } from "./src/theme/tokens";

export default function App() {
  const [fontsLoaded] = useFonts({
    Orbitron_900Black,
    Orbitron_700Bold,
    Montserrat_400Regular,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  const dependenciasAuth = useMemo(() => crearDependenciasAuth(), []);
  const dependenciasPublicar = useMemo(
    () => crearDependenciasPublicar(dependenciasAuth.http),
    [dependenciasAuth],
  );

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

  return (
    <SafeAreaProvider>
      <DependenciasAuthProvider dependencias={dependenciasAuth}>
        <DependenciasPublicarProvider dependencias={dependenciasPublicar}>
          <AuthStateProvider
            tokenStorage={dependenciasAuth.tokenStorage}
            cerrarSesionUseCase={dependenciasAuth.cerrarSesion}
            renovarSesionUseCase={dependenciasAuth.renovarSesion}
          >
            <NavigationContainer
              documentTitle={{
                formatter: (options) =>
                  options?.title ? `${options.title} · CARDZONE` : "CARDZONE",
              }}
            >
              <AuthNavigator />
              <StatusBar style="light" />
            </NavigationContainer>
          </AuthStateProvider>
        </DependenciasPublicarProvider>
      </DependenciasAuthProvider>
    </SafeAreaProvider>
  );
}
