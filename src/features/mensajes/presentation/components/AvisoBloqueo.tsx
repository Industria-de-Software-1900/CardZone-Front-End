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
  texto: string;
  /** Si se pasa, se ofrece desbloquear (solo cuando fue usted quien bloqueó). */
  onDesbloquear?: () => void;
  procesando?: boolean;
}

/** Aviso fijo del chat cuando hay un bloqueo: el campo para escribir queda deshabilitado. */
export function AvisoBloqueo({
  texto,
  onDesbloquear,
  procesando = false,
}: Props) {
  return (
    <View style={styles.aviso} accessibilityRole="alert">
      <Text style={styles.texto}>⛔ {texto}</Text>
      {onDesbloquear ? (
        <Pressable
          onPress={onDesbloquear}
          disabled={procesando}
          accessibilityRole="button"
          accessibilityLabel="Desbloquear usuario"
          accessibilityState={{ disabled: procesando, busy: procesando }}
          style={[styles.boton, procesando && styles.inactivo]}
        >
          <Text style={styles.botonTexto}>
            {procesando ? "Desbloqueando…" : "Desbloquear"}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  aviso: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.error,
  },
  texto: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  boton: {
    minHeight: MIN_TOUCH,
    alignSelf: "flex-start",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  inactivo: { opacity: 0.5 },
  botonTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
