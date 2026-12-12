import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, fonts, radius, spacing } from "../theme/tokens";

interface Props {
  icono?: string;
  titulo: string;
  mensaje?: string;
  accion?: { texto: string; onPress: () => void };
}

/** Estado vacío / error con acción opcional (Reintentar, Limpiar filtros...). */
export function EstadoVacio({ icono = "🗂️", titulo, mensaje, accion }: Props) {
  return (
    <View style={styles.contenedor} accessibilityLiveRegion="polite">
      <Text style={styles.icono}>{icono}</Text>
      <Text style={styles.titulo}>{titulo}</Text>
      {mensaje ? <Text style={styles.mensaje}>{mensaje}</Text> : null}
      {accion ? (
        <Pressable
          onPress={accion.onPress}
          accessibilityRole="button"
          accessibilityLabel={accion.texto}
          style={({ pressed }) => [styles.boton, pressed && { opacity: 0.8 }]}
        >
          <Text style={styles.botonTexto}>{accion.texto}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    alignItems: "center",
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  icono: { fontSize: 36 },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.body + 2,
    textAlign: "center",
  },
  mensaje: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    textAlign: "center",
  },
  boton: {
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  botonTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
