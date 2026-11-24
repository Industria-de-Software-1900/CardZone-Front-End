import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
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
import { useAuthState } from "../../../../core/auth/AuthStateContext";

type Props = NativeStackScreenProps<AuthStackParamList, "Perfil">;

export function PerfilScreen({ navigation }: Props) {
  const { usuario, estaAutenticado, cerrarSesion } = useAuthState();

  const manejarCerrarSesion = async () => {
    await cerrarSesion();
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  };

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        estaAutenticado={estaAutenticado}
        onLogin={() => navigation.navigate("Login")}
        onPerfil={() => {}}
        onExplorar={() => navigation.navigate("Explorar")}
      />

      <View style={styles.contenido}>
        <View style={styles.tarjeta}>
          <Text style={styles.titulo} accessibilityRole="header">
            Mi Perfil
          </Text>

          <View style={styles.seccionInfo}>
            <Text style={styles.etiqueta}>Nombre de Usuario:</Text>
            <Text style={styles.valor}>
              {usuario?.nombreUsuario ?? "Usuario"}
            </Text>

            {usuario?.correo ? (
              <>
                <Text style={styles.etiqueta}>Correo electrónico:</Text>
                <Text style={styles.valor}>{usuario.correo}</Text>
              </>
            ) : null}

            {usuario?.id ? (
              <>
                <Text style={styles.etiqueta}>ID de Usuario:</Text>
                <Text style={styles.valorId}>{usuario.id}</Text>
              </>
            ) : null}

            {usuario?.roles && usuario.roles.length > 0 ? (
              <>
                <Text style={styles.etiqueta}>Roles:</Text>
                <View style={styles.rolesFila}>
                  {usuario.roles.map((rol) => (
                    <View key={rol} style={styles.rolBadge}>
                      <Text style={styles.rolTexto}>{rol}</Text>
                    </View>
                  ))}
                </View>
              </>
            ) : null}
          </View>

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
    marginBottom: spacing.xl,
  },
  seccionInfo: {
    marginBottom: spacing.xxl,
    gap: spacing.xs,
  },
  etiqueta: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.small,
    marginTop: spacing.sm,
  },
  valor: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: fontSizes.body,
  },
  valorId: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
  },
  rolesFila: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  rolBadge: {
    backgroundColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  rolTexto: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.small,
  },
  accion: {
    marginTop: spacing.md,
  },
});
