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
import { crearDependenciasBusqueda } from "./src/di/crearDependenciasBusqueda";
import { crearDependenciasInicio } from "./src/di/crearDependenciasInicio";
import { crearDependenciasPublicar } from "./src/di/crearDependenciasPublicar";
import { DependenciasAuthProvider } from "./src/features/auth/presentation/DependenciasAuth";
import { DependenciasBusquedaProvider } from "./src/features/busqueda/presentation/DependenciasBusqueda";
import { DependenciasInicioProvider } from "./src/features/inicio/presentation/DependenciasInicio";
import { DependenciasPublicarProvider } from "./src/features/publicar/presentation/DependenciasPublicar";
import { AuthStateProvider } from "./src/core/auth/AuthStateContext";
import { AuthNavigator } from "./src/navigation/AuthNavigator";
import { linking } from "./src/navigation/linking";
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

  const dependenciasBusqueda = useMemo(
    () => crearDependenciasBusqueda(dependenciasAuth.http),
    [dependenciasAuth],
  );

  const dependenciasInicio = useMemo(
    () => crearDependenciasInicio(dependenciasAuth.http),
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
        <DependenciasBusquedaProvider dependencias={dependenciasBusqueda}>
          <DependenciasInicioProvider dependencias={dependenciasInicio}>
            <DependenciasPublicarProvider dependencias={dependenciasPublicar}>
              <AuthStateProvider
                tokenStorage={dependenciasAuth.tokenStorage}
                cerrarSesionUseCase={dependenciasAuth.cerrarSesion}
                renovarSesionUseCase={dependenciasAuth.renovarSesion}
              >
                <NavigationContainer
                  linking={linking}
                  documentTitle={{
                    formatter: (options) =>
                      options?.title
                        ? `${options.title} · CARDZONE`
                        : "CARDZONE",
                  }}
                >
                  <AuthNavigator />
                  <StatusBar style="light" />
                </NavigationContainer>
              </AuthStateProvider>
            </DependenciasPublicarProvider>
          </DependenciasInicioProvider>
        </DependenciasBusquedaProvider>
      </DependenciasAuthProvider>
    </SafeAreaProvider>
  );
}
