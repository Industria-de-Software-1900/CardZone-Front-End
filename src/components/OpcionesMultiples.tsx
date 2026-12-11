import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../theme/tokens";
import { ErrorMessage } from "./ErrorMessage";

export interface OpcionMultiple<T extends string> {
  id: T;
  etiqueta: string;
}

interface Props<T extends string> {
  label: string;
  opciones: readonly OpcionMultiple<T>[];
  seleccionadas: readonly T[];
  onAlternar: (id: T) => void;
  error?: string;
}

/**
 * Grupo de opciones de selección múltiple (checkbox). La opción marcada se distingue por
 * borde, marca ✓ y estado accesible, no solo por color.
 */
export function OpcionesMultiples<T extends string>({
  label,
  opciones,
  seleccionadas,
  onAlternar,
  error,
}: Props<T>) {
  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{label}</Text>
      <View style={styles.fila} accessibilityLabel={label}>
        {opciones.map((opcion) => {
          const marcada = seleccionadas.includes(opcion.id);
          return (
            <Pressable
              key={opcion.id}
              onPress={() => onAlternar(opcion.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: marcada }}
              accessibilityLabel={opcion.etiqueta}
              style={[styles.opcion, marcada && styles.opcionMarcada]}
            >
              <Text style={[styles.texto, marcada && styles.textoMarcado]}>
                {marcada ? "✓ " : ""}
                {opcion.etiqueta}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <ErrorMessage message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: spacing.sm },
  etiqueta: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
  },
  fila: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  opcion: {
    minHeight: MIN_TOUCH,
    minWidth: MIN_TOUCH,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
  },
  opcionMarcada: { borderColor: colors.primary, borderWidth: 1.5 },
  texto: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  textoMarcado: { color: colors.text, fontFamily: fonts.button },
});
