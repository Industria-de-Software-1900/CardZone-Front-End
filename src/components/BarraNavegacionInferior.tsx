import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, MIN_TOUCH, spacing } from "../theme/tokens";

export type PestanaPrincipal = "inicio" | "buscar" | "vender" | "perfil";

const PESTANAS: readonly {
  id: PestanaPrincipal;
  icono: string;
  etiqueta: string;
}[] = [
  { id: "inicio", icono: "⌂", etiqueta: "Inicio" },
  { id: "buscar", icono: "⌕", etiqueta: "Buscar" },
  { id: "vender", icono: "＋", etiqueta: "Vender" },
  { id: "perfil", icono: "☺", etiqueta: "Perfil" },
];
///asfasdf
interface Props {
  activa: PestanaPrincipal;
  onSeleccionar: (pestana: PestanaPrincipal) => void;
}

/** Barra de navegación inferior (solo móvil; en web se usa TopNavBar). */
export function BarraNavegacionInferior({ activa, onSeleccionar }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.barra,
        { paddingBottom: Math.max(insets.bottom, spacing.sm) },
      ]}
      accessibilityRole="tablist"
    >
      {PESTANAS.map((p) => {
        const seleccionada = p.id === activa;
        return (
          <Pressable
            key={p.id}
            onPress={() => onSeleccionar(p.id)}
            accessibilityRole="tab"
            accessibilityLabel={p.etiqueta}
            accessibilityState={{ selected: seleccionada }}
            style={styles.item}
          >
            <Text style={[styles.icono, seleccionada && styles.activo]}>
              {p.icono}
            </Text>
            <Text style={[styles.etiqueta, seleccionada && styles.activo]}>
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
    paddingTop: spacing.xs,
  },
  item: {
    flex: 1,
    minHeight: MIN_TOUCH,
    alignItems: "center",
    justifyContent: "center",
  },
  icono: { color: colors.textSecondary, fontSize: 20 },
  etiqueta: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: 11,
  },
  activo: { color: colors.primary },
});
