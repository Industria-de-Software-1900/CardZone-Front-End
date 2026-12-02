import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StyleSheet, Text, View } from "react-native";
import { RegistroScreen } from "../features/auth/presentation/screens/RegistroScreen";
import { ConfirmacionCuentaScreen } from "../features/auth/presentation/screens/ConfirmacionCuentaScreen";
import { LandingScreen } from "../features/landing/presentation/screens/LandingScreen";
import type { AuthStackParamList } from "./types";
import { colors, fonts } from "../theme/tokens";

const Stack = createNativeStackNavigator<AuthStackParamList>();

function LoginPlaceholderScreen() {
  return (
    <View style={styles.loginContainer}>
      <Text style={styles.loginText}>
        Pantalla de inicio de sesión (próximamente)
      </Text>
    </View>
  );
}

export function AuthNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Landing"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Landing" component={LandingScreen} />
      <Stack.Screen name="Registro" component={RegistroScreen} />
      <Stack.Screen
        name="ConfirmacionCuenta"
        component={ConfirmacionCuentaScreen}
      />
      <Stack.Screen name="Login" component={LoginPlaceholderScreen} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loginContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loginText: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 16,
    textAlign: "center",
  },
});
