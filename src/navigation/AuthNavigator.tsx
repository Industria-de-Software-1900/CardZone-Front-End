// src/navigation/AuthNavigator.tsx
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { ConfirmacionCuentaScreen } from "../features/auth/presentation/screens/ConfirmacionCuentaScreen";
import { ExplorarScreen } from "../features/auth/presentation/screens/ExplorarScreen";
import { LoginScreen } from "../features/auth/presentation/screens/LoginScreen";
import { PerfilScreen } from "../features/auth/presentation/screens/PerfilScreen";
import { RecuperarCuentaScreen } from "../features/auth/presentation/screens/RecuperarCuentaScreen";
import { RegistroScreen } from "../features/auth/presentation/screens/RegistroScreen";
import { colors } from "../theme/tokens";
import type { AuthStackParamList } from "./types";

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Login"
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
      <Stack.Screen name="RecuperarCuenta" component={RecuperarCuentaScreen} />
      <Stack.Screen name="Explorar" component={ExplorarScreen} />
      <Stack.Screen name="Perfil" component={PerfilScreen} />
    </Stack.Navigator>
  );
}
