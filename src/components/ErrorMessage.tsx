import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, fonts, spacing } from "../theme/tokens";

interface Props {
  message?: string;
}

/**
 * Mensaje de error de formulario. Usa icono + texto (no solo color) y se anuncia
 * a los lectores de pantalla cuando aparece.
 */
export function ErrorMessage({ message }: Props) {
  if (!message) return null;
  return (
    <View
      style={styles.fila}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <View style={styles.icono}>
        <Text style={styles.signo}>!</Text>
      </View>
      <Text style={styles.texto}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  icono: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.error,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  signo: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 13,
  },
  texto: {
    flex: 1,
    color: colors.errorText,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
});
