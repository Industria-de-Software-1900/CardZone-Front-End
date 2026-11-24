import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, fonts, spacing } from "../../../../theme/tokens";
import { requisitosContrasena } from "../../domain/validation/reglasRegistro";

/** Lista en vivo de los requisitos de la contraseña. Marca con ✓ o ○ además del color. */
export function PasswordRequirements({ contrasena }: { contrasena: string }) {
  return (
    <View style={styles.lista} accessibilityLabel="Requisitos de la contraseña">
      {requisitosContrasena(contrasena).map((requisito) => (
        <Text
          key={requisito.id}
          accessibilityLabel={`${requisito.texto}: ${requisito.cumple ? "cumplido" : "pendiente"}`}
          style={[styles.item, requisito.cumple && styles.cumplido]}
        >
          {requisito.cumple ? "✓" : "○"} {requisito.texto}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  lista: { marginTop: spacing.sm, gap: spacing.xs },
  item: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  cumplido: { color: colors.success },
});
