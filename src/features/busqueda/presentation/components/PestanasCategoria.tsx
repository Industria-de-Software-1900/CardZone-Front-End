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
import type { CategoriaBusqueda } from "../../domain/entities/CatalogosBusqueda";

interface Props {
  categorias: readonly CategoriaBusqueda[];
  seleccionada: number | null;
  onSeleccionar: (id: number | null) => void;
}

/** Pestañas tipo píldora de Figma: «Todas» más una por categoría del catálogo. */
export function PestanasCategoria({
  categorias,
  seleccionada,
  onSeleccionar,
}: Props) {
  const pestanas = [
    { id: null, nombre: "Todas" },
    ...categorias.map((c) => ({ id: c.id, nombre: c.nombre })),
  ];
  return (
    <ScrollView
      horizontal
      style={styles.sinCrecer}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.fila}
      accessibilityRole="tablist"
    >
      {pestanas.map((pestana) => {
        const activa = pestana.id === seleccionada;
        return (
          <Pressable
            key={pestana.id ?? "todas"}
            onPress={() => onSeleccionar(pestana.id)}
            accessibilityRole="tab"
            accessibilityLabel={pestana.nombre}
            accessibilityState={{ selected: activa }}
            style={[styles.pestana, activa && styles.activa]}
          >
            <Text style={[styles.texto, activa && styles.textoActivo]}>
              {pestana.nombre}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Sin esto, dentro de una columna con flex el desplazable se encoge y queda recortado.
  sinCrecer: { flexGrow: 0, flexShrink: 0 },
  fila: { gap: spacing.md, paddingVertical: spacing.xs },
  pestana: {
    minHeight: MIN_TOUCH,
    minWidth: MIN_TOUCH,
    paddingHorizontal: spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  activa: { backgroundColor: colors.primary },
  texto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.body,
  },
  textoActivo: { color: colors.onPrimary },
});
