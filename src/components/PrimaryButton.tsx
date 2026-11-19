import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors, fontSizes, fonts, radius } from "../theme/tokens";

interface Props {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  /** Texto que anuncian los lectores de pantalla mientras carga. */
  loadingLabel?: string;
}

export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  loadingLabel,
}: Props) {
  const inactivo = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactivo}
      accessibilityRole="button"
      accessibilityLabel={loading ? (loadingLabel ?? title) : title}
      accessibilityState={{ disabled: inactivo, busy: loading }}
      style={({ pressed }) => [
        styles.boton,
        inactivo && styles.inactivo,
        pressed && styles.presionado,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.onPrimary} />
      ) : (
        <Text style={styles.texto}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    width: "100%",
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  inactivo: { opacity: 0.6 },
  presionado: { opacity: 0.85 },
  texto: {
    color: colors.onPrimary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
