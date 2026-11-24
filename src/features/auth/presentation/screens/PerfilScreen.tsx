import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TopNavBar } from "../../../../components/TopNavBar";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";
import type { SesionAutenticada } from "../../domain/entities/Login";
import { useDependenciasAuth } from "../DependenciasAuth";

type Props = NativeStackScreenProps<AuthStackParamList, "Perfil">;

export function PerfilScreen({ navigation }: Props) {
  const { obtenerSesion, cerrarSesion } = useDependenciasAuth();
  const [sesion, setSesion] = useState<SesionAutenticada | null>(null);

  useEffect(() => {
    obtenerSesion.ejecutar().then(setSesion);
  }, [obtenerSesion]);

  const manejarCerrarSesion = async () => {
    await cerrarSesion.ejecutar();
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  };

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        autenticado={Boolean(sesion)}
        onLogin={() => navigation.navigate("Login")}
        onPerfil={() => {}}
        onExplorar={() => navigation.navigate("Explorar")}
      />

      <View style={styles.contenido}>
        <View style={styles.tarjeta}>
          <Text style={styles.titulo} accessibilityRole="header">
            Mi Perfil
          </Text>

          <Text style={styles.dato}>
            {sesion?.usuario ?? sesion?.correo ?? "Sesión activa"}
          </Text>

          <View style={styles.accion}>
            <PrimaryButton
              title="Cerrar sesión"
              onPress={manejarCerrarSesion}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contenido: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.lg,
  },
  tarjeta: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h1,
    marginBottom: spacing.md,
  },
  dato: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    marginBottom: spacing.xl,
  },
  accion: {
    marginTop: spacing.md,
  },
});
