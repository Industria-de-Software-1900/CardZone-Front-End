import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { Mensaje } from "../../domain/entities/Mensaje";
import { formatearHora } from "../../domain/services/conversacion";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";

/** Línea centrada con un paso de la negociación ("Ofreció L 900.00 · 3:45 p. m."). */
export function EventoOferta({ mensaje }: { mensaje: Mensaje }) {
  const hora = formatearHora(new Date(mensaje.enviadoEn));
  return (
    <View style={styles.fila} accessibilityLabel={`${mensaje.texto}, ${hora}`}>
      <Text style={styles.texto}>
        {mensaje.texto} · {hora}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fila: {
    alignSelf: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  texto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
    textAlign: "center",
  },
});
