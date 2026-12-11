import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fontSizes, fonts, MIN_TOUCH, spacing } from "../theme/tokens";

export type PestanaInferior = "inicio" | "explorar" | "vender" | "perfil";

interface Props {
  activa: PestanaInferior;
  onSeleccionar: (pestana: PestanaInferior) => void;
}

const PESTANAS: readonly {
  id: PestanaInferior;
  etiqueta: string;
  icono: string;
}[] = [
  { id: "inicio", etiqueta: "Inicio", icono: "⌂" },
  { id: "explorar", etiqueta: "Explorar", icono: "⌕" },
  { id: "vender", etiqueta: "Vender", icono: "＋" },
  { id: "perfil", etiqueta: "Mi Perfil", icono: "☺" },
];

/** Navegación inferior de móvil. La pestaña activa se marca con color, negrita y estado accesible. */
export function BarraInferior({ activa, onSeleccionar }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.barra,
        { paddingBottom: Math.max(insets.bottom, spacing.xs) },
      ]}
      accessibilityRole="tablist"
    >
      {PESTANAS.map((p) => {
        const esActiva = p.id === activa;
        return (
          <Pressable
            key={p.id}
            onPress={() => onSeleccionar(p.id)}
            accessibilityRole="tab"
            accessibilityLabel={p.etiqueta}
            accessibilityState={{ selected: esActiva }}
            style={styles.pestana}
          >
            <Text style={[styles.icono, esActiva && styles.activo]}>
              {p.icono}
            </Text>
            <Text style={[styles.texto, esActiva && styles.activo]}>
              {p.etiqueta}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  barra: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  pestana: {
    flex: 1,
    minHeight: MIN_TOUCH,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xs,
  },
  icono: {
    color: colors.textSecondary,
    fontFamily: fonts.button,
    fontSize: fontSizes.h2,
  },
  texto: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
  },
  activo: { color: colors.primary, fontFamily: fonts.button },
});
