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
import { aplicarEstilosWeb } from "./src/theme/estilosWeb";
import { crearDependenciasMisPublicaciones } from "./src/di/crearDependenciasMisPublicaciones";
import { DependenciasMisPublicacionesProvider } from "./src/features/misPublicaciones/presentation/DependenciasMisPublicaciones";
import { crearDependenciasVendedor } from "./src/di/crearDependenciasVendedor";
import { crearDependenciasPlan } from "./src/di/crearDependenciasPlan";
import { DependenciasPlanProvider } from "./src/features/plan/presentation/DependenciasPlan";
import { crearDependenciasPublicar } from "./src/di/crearDependenciasPublicar";
import { crearDependenciasPedidos } from "./src/di/crearDependenciasPedidos";
import { DependenciasPedidosProvider } from "./src/features/pedidos/presentation/DependenciasPedidos";
import { crearDependenciasPagos } from "./src/di/crearDependenciasPagos";
import { DependenciasPagosProvider } from "./src/features/pagos/presentation/DependenciasPagos";
import { crearDependenciasVerificacion } from "./src/di/crearDependenciasVerificacion";
import { DependenciasVerificacionProvider } from "./src/features/verificacion/presentation/DependenciasVerificacion";
import { crearDependenciasCheckout } from "./src/di/crearDependenciasCheckout";
import { DependenciasCheckoutProvider } from "./src/features/checkout/presentation/DependenciasCheckout";
import { DependenciasCatalogoProvider } from "./src/features/catalog/presentation/DependenciasCatalogo";
import { DependenciasAuthProvider } from "./src/features/auth/presentation/DependenciasAuth";
import { DependenciasVendedorProvider } from "./src/features/vendedor/presentation/DependenciasVendedor";
import { DependenciasPublicarProvider } from "./src/features/publicar/presentation/DependenciasPublicar";
import { crearDependenciasDeseos } from "./src/di/crearDependenciasDeseos";
import { crearDependenciasAlertas } from "./src/di/crearDependenciasAlertas";
import { crearDependenciasNotificaciones } from "./src/di/crearDependenciasNotificaciones";
import { DependenciasDeseosProvider } from "./src/features/deseos/presentation/DependenciasDeseos";
import { MigracionDeseos } from "./src/features/deseos/presentation/components/MigracionDeseos";
import { DependenciasAlertasProvider } from "./src/features/alertas/presentation/DependenciasAlertas";
import { DependenciasNotificacionesProvider } from "./src/features/notificaciones/presentation/DependenciasNotificaciones";
import { crearDependenciasMensajes } from "./src/di/crearDependenciasMensajes";
import { DependenciasMensajesProvider } from "./src/features/mensajes/presentation/DependenciasMensajes";
import { ExpoCamara } from "./src/features/publicar/infrastructure/camara/ExpoCamara";
import { crearDependenciasOfertas } from "./src/di/crearDependenciasOfertas";
import { DependenciasOfertasProvider } from "./src/features/ofertas/presentation/DependenciasOfertas";
import { crearDependenciasAdmin } from "./src/di/crearDependenciasAdmin";
import { DependenciasAdminProvider } from "./src/features/admin/presentation/DependenciasAdmin";
import { crearDependenciasCuenta } from "./src/di/crearDependenciasCuenta";
import { DependenciasCuentaProvider } from "./src/features/cuenta/presentation/DependenciasCuenta";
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
      Verificar: "verificar",
      RecuperarCuenta: "recuperar-cuenta",
      // Enlace del correo de [BE] HU-01.3: /restablecer-contrasena?correo=…&token=…
      RestablecerContrasena: "restablecer-contrasena",
      Checkout: "comprar/:publicacionId",
      MisPedidos: "mis-pedidos",
      SeguimientoPedido: "pedido/:id",
      PanelVerificador: "verificaciones",
      PreciosAdmin: "admin/precios",
      ReporteVerificacion: "verificaciones/:id",
    },
  },
};

aplicarEstilosWeb();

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

  const dependenciasVendedor = useMemo(
    () => crearDependenciasVendedor(dependenciasAuth.http),
    [dependenciasAuth],
  );

  const dependenciasMisPublicaciones = useMemo(
    () => crearDependenciasMisPublicaciones(dependenciasAuth.http),
    [dependenciasAuth],
  );

  const dependenciasDeseos = useMemo(
    () => crearDependenciasDeseos(dependenciasAuth.http),
    [dependenciasAuth],
  );

  const dependenciasAlertas = useMemo(
    () => crearDependenciasAlertas(dependenciasAuth.http),
    [dependenciasAuth],
  );

  const dependenciasNotificaciones = useMemo(
    () => crearDependenciasNotificaciones(dependenciasAuth.http),
    [dependenciasAuth],
  );

  const dependenciasPlan = useMemo(
    () => crearDependenciasPlan(dependenciasAuth.http),
    [dependenciasAuth],
  );

  const dependenciasAdmin = useMemo(
    () => crearDependenciasAdmin(dependenciasAuth.http),
    [dependenciasAuth],
  );

  const dependenciasCuenta = useMemo(
    () => crearDependenciasCuenta(dependenciasAuth.http, new ExpoCamara()),
    [dependenciasAuth],
  );

  const dependenciasMensajes = useMemo(
    () =>
      crearDependenciasMensajes(
        dependenciasAuth.http,
        dependenciasAuth.tokenStorage,
        new ExpoCamara(),
      ),
    [dependenciasAuth],
  );

  const dependenciasOfertas = useMemo(
    () => crearDependenciasOfertas(dependenciasAuth.http),
    [dependenciasAuth],
  );

  const dependenciasPedidos = useMemo(
    () => crearDependenciasPedidos(dependenciasAuth.http),
    [dependenciasAuth],
  );

  const dependenciasPagos = useMemo(
    () => crearDependenciasPagos(dependenciasAuth.http),
    [dependenciasAuth],
  );

  const dependenciasVerificacion = useMemo(
    () =>
      crearDependenciasVerificacion(
        dependenciasAuth.http,
        dependenciasPublicar.obtenerCatalogos,
      ),
    [dependenciasAuth, dependenciasPublicar],
  );

  const dependenciasCheckout = useMemo(
    () =>
      crearDependenciasCheckout(
        dependenciasAuth.http,
        dependenciasCatalogo.obtenerDetalle,
      ),
    [dependenciasAuth, dependenciasCatalogo],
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
            <DependenciasVendedorProvider dependencias={dependenciasVendedor}>
              <DependenciasMisPublicacionesProvider
                dependencias={dependenciasMisPublicaciones}
              >
                <DependenciasPlanProvider dependencias={dependenciasPlan}>
                  <AuthStateProvider
                    tokenStorage={dependenciasAuth.tokenStorage}
                    cerrarSesionUseCase={dependenciasAuth.cerrarSesion}
                    renovarSesionUseCase={dependenciasAuth.renovarSesion}
                  >
                    <DependenciasPedidosProvider
                      dependencias={dependenciasPedidos}
                    >
                      <DependenciasPagosProvider
                        dependencias={dependenciasPagos}
                      >
                        <DependenciasVerificacionProvider
                          dependencias={dependenciasVerificacion}
                        >
                          <DependenciasAdminProvider
                            dependencias={dependenciasAdmin}
                          >
                            <DependenciasCuentaProvider
                              dependencias={dependenciasCuenta}
                            >
                              <DependenciasMensajesProvider
                                dependencias={dependenciasMensajes}
                              >
                                <DependenciasOfertasProvider
                                  dependencias={dependenciasOfertas}
                                >
                                  <DependenciasCheckoutProvider
                                    dependencias={dependenciasCheckout}
                                  >
                                    <DependenciasDeseosProvider
                                      dependencias={dependenciasDeseos}
                                    >
                                      <DependenciasAlertasProvider
                                        dependencias={dependenciasAlertas}
                                      >
                                        <DependenciasNotificacionesProvider
                                          dependencias={
                                            dependenciasNotificaciones
                                          }
                                        >
                                          <MigracionDeseos />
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
                                        </DependenciasNotificacionesProvider>
                                      </DependenciasAlertasProvider>
                                    </DependenciasDeseosProvider>
                                  </DependenciasCheckoutProvider>
                                </DependenciasOfertasProvider>
                              </DependenciasMensajesProvider>
                            </DependenciasCuentaProvider>
                          </DependenciasAdminProvider>
                        </DependenciasVerificacionProvider>
                      </DependenciasPagosProvider>
                    </DependenciasPedidosProvider>
                  </AuthStateProvider>
                </DependenciasPlanProvider>
              </DependenciasMisPublicacionesProvider>
            </DependenciasVendedorProvider>
          </DependenciasCatalogoProvider>
        </DependenciasPublicarProvider>
      </DependenciasAuthProvider>
    </SafeAreaProvider>
  );
}
