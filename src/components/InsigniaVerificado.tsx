import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, fonts, fontSizes, radius, spacing } from "../theme/tokens";

/** Insignia de artículo con reporte de verificación auténtico (HU-04.2). */
export function InsigniaVerificado({
  compacta = false,
}: {
  compacta?: boolean;
}) {
  return (
    <View
      style={[styles.insignia, compacta && styles.compacta]}
      accessibilityLabel="Verificado por CARDZONE"
    >
      <Text style={[styles.texto, compacta && styles.textoCompacto]}>
        ✓ Verificado por CARDZONE
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  insignia: {
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  compacta: { paddingHorizontal: spacing.sm, paddingVertical: 1 },
  texto: {
    color: colors.primary,
    fontFamily: fonts.bold,
    fontSize: fontSizes.label,
  },
  textoCompacto: { fontSize: 10 },
});
