import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, fonts, MIN_TOUCH, spacing } from "../theme/tokens";
import { ErrorMessage } from "./ErrorMessage";

interface Props {
  cargando: boolean;
  error: boolean;
  onPress: () => void;
}

/** «Ver más» al final de una lista paginada, con su estado de carga y de error. */
export function VerMas({ cargando, error, onPress }: Props) {
  return (
    <View style={styles.contenedor}>
      <ErrorMessage
        message={
          error
            ? "No se pudieron cargar más elementos. Intente de nuevo."
            : undefined
        }
      />
      <Pressable
        onPress={onPress}
        disabled={cargando}
        accessibilityRole="button"
        accessibilityLabel={cargando ? "Cargando más" : "Ver más"}
        accessibilityState={{ disabled: cargando, busy: cargando }}
        style={[styles.boton, cargando && styles.inactivo]}
      >
        <Text style={styles.texto}>{cargando ? "Cargando…" : "Ver más"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: spacing.sm, alignItems: "center" },
  boton: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  inactivo: { opacity: 0.5 },
  texto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
