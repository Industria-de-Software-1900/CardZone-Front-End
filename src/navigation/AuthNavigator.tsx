import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { LoginScreen } from "../features/auth/presentation/screens/LoginScreen";
import { RegistroScreen } from "../features/auth/presentation/screens/RegistroScreen";
import { ConfirmacionCuentaScreen } from "../features/auth/presentation/screens/ConfirmacionCuentaScreen";
import { ExplorarScreen } from "../features/catalog/presentation/screens/ExplorarScreen";
import { BuscarScreen } from "../features/catalog/presentation/screens/BuscarScreen";
import { DetallePublicacionScreen } from "../features/catalog/presentation/screens/DetallePublicacionScreen";
import { PerfilPublicoScreen } from "../features/auth/presentation/screens/PerfilPublicoScreen";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RecuperarCuentaScreen } from "../features/auth/presentation/screens/RecuperarCuentaScreen";
import { RestablecerContrasenaScreen } from "../features/auth/presentation/screens/RestablecerContrasenaScreen";
import { PerfilScreen } from "../features/auth/presentation/screens/PerfilScreen";
import { PublicarPaso1Screen } from "../features/publicar/presentation/screens/PublicarPaso1Screen";
import { PublicarPaso2Screen } from "../features/publicar/presentation/screens/PublicarPaso2Screen";
import { PublicarPaso3Screen } from "../features/publicar/presentation/screens/PublicarPaso3Screen";
import { PublicarCompletadoScreen } from "../features/publicar/presentation/screens/PublicarCompletadoScreen";
import { UsuariosBloqueadosScreen } from "../features/mensajes/presentation/screens/UsuariosBloqueadosScreen";
import { MisDeseosScreen } from "../features/deseos/presentation/screens/MisDeseosScreen";
import { MisAlertasScreen } from "../features/alertas/presentation/screens/MisAlertasScreen";
import { NuevaAlertaScreen } from "../features/alertas/presentation/screens/NuevaAlertaScreen";
import { NotificacionesScreen } from "../features/notificaciones/presentation/screens/NotificacionesScreen";
import { PreferenciasNotificacionScreen } from "../features/notificaciones/presentation/screens/PreferenciasNotificacionScreen";
import { MisPublicacionesScreen } from "../features/misPublicaciones/presentation/screens/MisPublicacionesScreen";
import { EditarPublicacionScreen } from "../features/publicar/presentation/screens/EditarPublicacionScreen";
import { PanelVendedorScreen } from "../features/vendedor/presentation/screens/PanelVendedorScreen";
import { ProximamenteScreen } from "../features/vendedor/presentation/screens/ProximamenteScreen";
import { PreciosAdminScreen } from "../features/admin/presentation/screens/PreciosAdminScreen";
import { PanelVerificadorScreen } from "../features/verificacion/presentation/screens/PanelVerificadorScreen";
import { ReporteVerificacionScreen } from "../features/verificacion/presentation/screens/ReporteVerificacionScreen";
import { CheckoutScreen } from "../features/checkout/presentation/screens/CheckoutScreen";
import { MisPedidosScreen } from "../features/pedidos/presentation/screens/MisPedidosScreen";
import { SeguimientoPedidoScreen } from "../features/pedidos/presentation/screens/SeguimientoPedidoScreen";
import { ConversacionesScreen } from "../features/mensajes/presentation/screens/ConversacionesScreen";
import { ChatScreen } from "../features/mensajes/presentation/screens/ChatScreen";
import type { AuthStackParamList } from "./types";
import { colors } from "../theme/tokens";
import { useAuthState } from "../core/auth/AuthStateContext";
import { LandingScreen } from "../features/landing/presentation/screen/LandingScreen";

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  const { estaAutenticado, cargando } = useAuthState();

  if (cargando) {
    return null;
  }

  return (
    <Stack.Navigator
      initialRouteName={estaAutenticado ? "Explorar" : "Landing"}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Landing" component={LandingRuta} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Registro" component={RegistroScreen} />
      <Stack.Screen
        name="ConfirmacionCuenta"
        component={ConfirmacionCuentaScreen}
      />
      <Stack.Screen name="Explorar" component={ExplorarScreen} />
      <Stack.Screen
        name="DetallePublicacion"
        component={DetallePublicacionScreen}
        options={{ title: "Anuncio" }}
      />
      <Stack.Screen name="PerfilPublico" component={PerfilPublicoRuta} />
      <Stack.Screen name="RecuperarCuenta" component={RecuperarCuentaScreen} />
      <Stack.Screen
        name="RestablecerContrasena"
        component={RestablecerContrasenaScreen}
      />
      <Stack.Screen name="Perfil" component={PerfilScreen} />
      <Stack.Screen name="PanelVendedor" component={PanelVendedorScreen} />
      <Stack.Screen name="Proximamente" component={ProximamenteScreen} />
      <Stack.Screen
        name="MisPublicaciones"
        component={MisPublicacionesScreen}
      />
      <Stack.Screen name="MisDeseos" component={MisDeseosScreen} />
      <Stack.Screen name="MisAlertas" component={MisAlertasScreen} />
      <Stack.Screen name="NuevaAlerta" component={NuevaAlertaScreen} />
      <Stack.Screen name="Notificaciones" component={NotificacionesScreen} />
      <Stack.Screen
        name="PreferenciasNotificacion"
        component={PreferenciasNotificacionScreen}
      />
      <Stack.Screen
        name="EditarPublicacion"
        component={EditarPublicacionScreen}
      />
      <Stack.Screen
        name="Busqueda"
        component={BuscarScreen}
        options={{ title: "Buscar" }}
      />
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{ title: "Confirmar pedido" }}
      />
      <Stack.Screen name="MisPedidos" component={MisPedidosScreen} />
      <Stack.Screen
        name="PanelVerificador"
        component={PanelVerificadorScreen}
      />
      <Stack.Screen
        name="PreciosAdmin"
        component={PreciosAdminScreen}
        options={{ title: "Precios" }}
      />
      <Stack.Screen
        name="ReporteVerificacion"
        component={ReporteVerificacionScreen}
      />
      <Stack.Screen
        name="SeguimientoPedido"
        component={SeguimientoPedidoScreen}
      />
      <Stack.Screen name="PublicarPaso1" component={PublicarPaso1Screen} />
      <Stack.Screen name="PublicarPaso2" component={PublicarPaso2Screen} />
      <Stack.Screen name="PublicarPaso3" component={PublicarPaso3Screen} />
      <Stack.Screen
        name="PublicarCompletado"
        component={PublicarCompletadoScreen}
      />
      <Stack.Screen name="Conversaciones" component={ConversacionesScreen} />
      <Stack.Screen
        name="UsuariosBloqueados"
        component={UsuariosBloqueadosScreen}
      />
      <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
  );
}

/** "Ver perfil" desde el detalle. La pantalla aún usa datos de ejemplo (HU de perfil público). */
function LandingRuta({
  navigation,
}: NativeStackScreenProps<AuthStackParamList, "Landing">) {
  const { estaAutenticado } = useAuthState();
  return (
    <LandingScreen
      onLogin={() => navigation.navigate(estaAutenticado ? "Perfil" : "Login")}
      onExplore={() => navigation.navigate("Explorar")}
      onPublish={() =>
        navigation.navigate(estaAutenticado ? "PublicarPaso1" : "Login")
      }
    />
  );
}
function PerfilPublicoRuta({
  navigation,
  route,
}: NativeStackScreenProps<AuthStackParamList, "PerfilPublico">) {
  return (
    <PerfilPublicoScreen
      vendedorId={route.params.vendedorId}
      onVolver={() => navigation.goBack()}
      onAbrirAnuncio={(id) => navigation.push("DetallePublicacion", { id })}
    />
  );
}
