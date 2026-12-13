import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Logotipo } from "../../../../components/Logotipo";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";

type Props = NativeStackScreenProps<AuthStackParamList, "ConfirmacionCuenta">;

export function ConfirmacionCuentaScreen({ navigation }: Props) {
  return (
    <View style={styles.pantalla}>
      <View style={styles.columna}>
        <Logotipo />

        <View style={styles.tarjeta}>
          <View
            style={styles.icono}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Text style={styles.marca}>✓</Text>
          </View>

          <Text style={styles.titulo} accessibilityRole="alert">
            Su cuenta ha sido creada con éxito
          </Text>
          <Text style={styles.texto}>
            Inicie sesión y verifique su correo y teléfono para comprar y
            vender.
          </Text>

          <View style={styles.accion}>
            <PrimaryButton
              title="Iniciar sesión"
              onPress={() =>
                navigation.replace("Login", { siguiente: "Verificar" })
              }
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
    padding: spacing.lg,
    justifyContent: "center",
  },
  columna: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    alignItems: "center",
    gap: spacing.xl,
  },
  tarjeta: {
    width: "100%",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
  },
  icono: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.trade,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  marca: { color: colors.text, fontFamily: fonts.bold, fontSize: 32 },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
    textAlign: "center",
  },
  texto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    textAlign: "center",
    marginTop: spacing.sm,
  },
  accion: { width: "100%", marginTop: spacing.xl },
});
