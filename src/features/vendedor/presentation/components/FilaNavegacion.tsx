import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";

interface Props {
  titulo: string;
  /** Número a la derecha (acciones pendientes); si falta, solo se muestra la flecha. */
  cantidad?: number;
  onPress: () => void;
}

/** Fila pulsable de una lista del panel: texto a la izquierda, cantidad y flecha a la derecha. */
export function FilaNavegacion({ titulo, cantidad, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        cantidad === undefined ? titulo : `${titulo}: ${cantidad}`
      }
      style={({ pressed }) => [styles.fila, pressed && styles.presionada]}
    >
      <Text style={styles.titulo}>{titulo}</Text>
      <View style={styles.derecha}>
        {cantidad !== undefined ? (
          <Text style={styles.cantidad}>{cantidad}</Text>
        ) : null}
        <Text style={styles.flecha}>›</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: MIN_TOUCH,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  presionada: { opacity: 0.85 },
  titulo: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  derecha: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  cantidad: {
    color: colors.primary,
    fontFamily: fonts.price,
    fontSize: fontSizes.price,
  },
  flecha: {
    color: colors.textSecondary,
    fontFamily: fonts.button,
    fontSize: fontSizes.icon,
  },
});
