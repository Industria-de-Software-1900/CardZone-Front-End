import React from "react";
import { StyleSheet, View } from "react-native";
import { colors, radius, spacing } from "../../../../theme/tokens";

const SECCIONES = [0, 1];
const TARJETAS = [0, 1, 2];

/** Marcador de posición mientras llegan los anuncios. */
export function EsqueletoPortada() {
  return (
    <View
      style={styles.contenedor}
      accessibilityRole="progressbar"
      accessibilityLabel="Cargando anuncios"
    >
      {SECCIONES.map((s) => (
        <View key={s} style={styles.seccion}>
          <View style={styles.titulo} />
          <View style={styles.fila}>
            {TARJETAS.map((t) => (
              <View key={t} style={styles.tarjeta} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: spacing.xxl },
  seccion: { gap: spacing.md },
  titulo: {
    width: "40%",
    height: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
  },
  fila: { flexDirection: "row", gap: spacing.md },
  tarjeta: {
    width: 152,
    aspectRatio: 0.55,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
