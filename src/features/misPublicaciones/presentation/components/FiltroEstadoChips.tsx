import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  FILTROS_ESTADO,
  type FiltroEstado,
} from "../../domain/entities/MiPublicacion";
import { etiquetaFiltro } from "../../domain/services/estadoPublicacion";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";

interface Props {
  filtro: FiltroEstado;
  onCambiar: (filtro: FiltroEstado) => void;
}

/** Chips para filtrar la lista por estado. */
export function FiltroEstadoChips({ filtro, onCambiar }: Props) {
  return (
    <View
      style={styles.fila}
      accessibilityRole="tablist"
      accessibilityLabel="Filtrar por estado"
    >
      {FILTROS_ESTADO.map((opcion) => {
        const activo = opcion === filtro;
        return (
          <Pressable
            key={opcion}
            onPress={() => onCambiar(opcion)}
            accessibilityRole="tab"
            accessibilityLabel={etiquetaFiltro(opcion)}
            accessibilityState={{ selected: activo }}
            style={[styles.chip, activo && styles.chipActivo]}
          >
            <Text style={[styles.texto, activo && styles.textoActivo]}>
              {etiquetaFiltro(opcion)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActivo: { borderColor: colors.primary },
  texto: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  textoActivo: { color: colors.text, fontFamily: fonts.button },
});
