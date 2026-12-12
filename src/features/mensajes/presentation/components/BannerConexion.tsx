import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { EstadoConexion } from "../../domain/entities/EstadoConexion";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";

const TEXTOS: Partial<Record<EstadoConexion, string>> = {
  conectando: "Conectando…",
  reconectando: "Sin conexión. Reconectando…",
  desconectada: "Sin conexión. Los mensajes no se enviarán.",
};

/** Aviso de conexión; no se muestra mientras todo funciona. */
export function BannerConexion({ estado }: { estado: EstadoConexion }) {
  const texto = TEXTOS[estado];
  if (!texto) return null;
  return (
    <View
      style={styles.banner}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Text style={styles.texto}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderColor: colors.condition,
    borderWidth: 1,
  },
  texto: {
    color: colors.condition,
    fontFamily: fonts.label,
    fontSize: fontSizes.bodySmall,
    textAlign: "center",
  },
});
