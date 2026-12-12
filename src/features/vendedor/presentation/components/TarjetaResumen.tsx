import React from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";

interface Props {
  titulo: string;
  /** Monto ya formateado (`L 3,500.00`). */
  monto: string;
  /** Detalle bajo el monto, por ejemplo «3 ventas». */
  detalle: string;
}

/** Tarjeta de cifra del panel: título, monto en Orbitron y detalle. */
export function TarjetaResumen({ titulo, monto, detalle }: Props) {
  return (
    <View
      style={styles.tarjeta}
      accessible
      accessibilityLabel={`${titulo}: ${monto}, ${detalle}`}
    >
      <Text style={styles.titulo}>{titulo}</Text>
      <Text style={styles.monto}>{monto}</Text>
      <Text style={styles.detalle}>{detalle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flex: 1,
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  titulo: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  monto: {
    color: colors.primary,
    fontFamily: fonts.price,
    fontSize: fontSizes.priceLarge,
  },
  detalle: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
});
