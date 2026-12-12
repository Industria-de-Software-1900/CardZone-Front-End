import React from "react";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import type { FiltroActivo } from "../../domain/services/describirFiltros";

interface Props {
  filtros: readonly FiltroActivo[];
  onQuitar: (clave: FiltroActivo["clave"]) => void;
}

/** Filtros activos como chips; cada uno se quita con un toque (la ✕ y el texto lo indican, no solo el color). */
export function ChipsFiltrosActivos({ filtros, onQuitar }: Props) {
  if (filtros.length === 0) return null;
  return (
    <ScrollView
      horizontal
      style={styles.sinCrecer}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.fila}
      accessibilityLabel="Filtros activos"
    >
      {filtros.map((filtro) => (
        <Pressable
          key={filtro.clave}
          onPress={() => onQuitar(filtro.clave)}
          accessibilityRole="button"
          accessibilityLabel={`Quitar filtro ${filtro.etiqueta}`}
          style={styles.chip}
        >
          <Text style={styles.texto}>{filtro.etiqueta}</Text>
          <Text style={styles.quitar}>✕</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Sin esto, dentro de una columna con flex el desplazable se encoge y queda recortado.
  sinCrecer: { flexGrow: 0, flexShrink: 0 },
  fila: { gap: spacing.sm, paddingVertical: spacing.xs },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minHeight: MIN_TOUCH,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  texto: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  quitar: {
    color: colors.textSecondary,
    fontFamily: fonts.button,
    fontSize: fontSizes.body,
  },
});
