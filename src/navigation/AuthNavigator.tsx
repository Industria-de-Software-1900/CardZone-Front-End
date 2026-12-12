import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { LoginScreen } from "../features/auth/presentation/screens/LoginScreen";
import { RegistroScreen } from "../features/auth/presentation/screens/RegistroScreen";
import { ConfirmacionCuentaScreen } from "../features/auth/presentation/screens/ConfirmacionCuentaScreen";
import { ExplorarScreen } from "../features/busqueda/presentation/screens/ExplorarScreen";
import { RecuperarCuentaScreen } from "../features/auth/presentation/screens/RecuperarCuentaScreen";
import { PerfilScreen } from "../features/auth/presentation/screens/PerfilScreen";
import { PublicarPaso1Screen } from "../features/publicar/presentation/screens/PublicarPaso1Screen";
import { PublicarPaso2Screen } from "../features/publicar/presentation/screens/PublicarPaso2Screen";
import { PublicarPaso3Screen } from "../features/publicar/presentation/screens/PublicarPaso3Screen";
import { PublicarCompletadoScreen } from "../features/publicar/presentation/screens/PublicarCompletadoScreen";
import { InicioScreen } from "../features/inicio/presentation/screens/InicioScreen";
import { PublicacionDetalleScreen } from "../features/detalle/presentation/screens/PublicacionDetalleScreen";
import type { AuthStackParamList } from "./types";
import { colors } from "../theme/tokens";
import { useAuthState } from "../core/auth/AuthStateContext";

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  const { estaAutenticado, cargando } = useAuthState();

  if (cargando) {
    return null;
  }

  return (
    <Stack.Navigator
      initialRouteName={estaAutenticado ? "Inicio" : "Login"}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Registro" component={RegistroScreen} />
      <Stack.Screen
        name="ConfirmacionCuenta"
        component={ConfirmacionCuentaScreen}
      />
      <Stack.Screen name="Inicio" component={InicioScreen} />
      <Stack.Screen
        name="PublicacionDetalle"
        component={PublicacionDetalleScreen}
      />
      <Stack.Screen name="Explorar" component={ExplorarScreen} />
      <Stack.Screen name="RecuperarCuenta" component={RecuperarCuentaScreen} />
      <Stack.Screen name="Perfil" component={PerfilScreen} />
      <Stack.Screen name="PublicarPaso1" component={PublicarPaso1Screen} />
      <Stack.Screen name="PublicarPaso2" component={PublicarPaso2Screen} />
      <Stack.Screen name="PublicarPaso3" component={PublicarPaso3Screen} />
      <Stack.Screen
        name="PublicarCompletado"
        component={PublicarCompletadoScreen}
      />
    </Stack.Navigator>
  );
}
