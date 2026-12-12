import React, { useMemo } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  NavigationContainer,
  type LinkingOptions,
} from "@react-navigation/native";
import { ActivityIndicator, Platform, View } from "react-native";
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
import { crearDependenciasCatalogo } from "./src/di/crearDependenciasCatalogo";
import { crearDependenciasPublicar } from "./src/di/crearDependenciasPublicar";
import { DependenciasCatalogoProvider } from "./src/features/catalog/presentation/DependenciasCatalogo";
import { DependenciasAuthProvider } from "./src/features/auth/presentation/DependenciasAuth";
import { DependenciasPublicarProvider } from "./src/features/publicar/presentation/DependenciasPublicar";
import { AuthStateProvider } from "./src/core/auth/AuthStateContext";
import { AuthNavigator } from "./src/navigation/AuthNavigator";
import type { AuthStackParamList } from "./src/navigation/types";
import { colors } from "./src/theme/tokens";

/**
 * Solo web: rutas con URL propia para compartir búsquedas y anuncios.
 * Los filtros de búsqueda viajan como query string (/buscar?q=zelda&orden=fecha).
 */
const linking: LinkingOptions<AuthStackParamList> = {
  enabled: Platform.OS === "web",
  prefixes: [],
  config: {
    screens: {
      Busqueda: "buscar",
      DetallePublicacion: "publicacion/:id",
      PerfilPublico: "vendedor/:vendedorId",
    },
  },
};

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
  const dependenciasCatalogo = useMemo(
    () =>
      crearDependenciasCatalogo(
        dependenciasAuth.http,
        dependenciasAuth.listarCiudades,
      ),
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
          <DependenciasCatalogoProvider dependencias={dependenciasCatalogo}>
            <AuthStateProvider
              tokenStorage={dependenciasAuth.tokenStorage}
              cerrarSesionUseCase={dependenciasAuth.cerrarSesion}
              renovarSesionUseCase={dependenciasAuth.renovarSesion}
            >
              <NavigationContainer
                linking={linking}
                documentTitle={{
                  formatter: (options) =>
                    options?.title ? `${options.title} · CARDZONE` : "CARDZONE",
                }}
              >
                <AuthNavigator />
                <StatusBar style="light" />
              </NavigationContainer>
            </AuthStateProvider>
          </DependenciasCatalogoProvider>
        </DependenciasPublicarProvider>
      </DependenciasAuthProvider>
    </SafeAreaProvider>
  );
}
