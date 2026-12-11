import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  spacing,
} from "../../../../theme/tokens";

interface Props {
  consulta: string;
  hayFiltros: boolean;
  onQuitarFiltros: () => void;
}

/** «Sin resultados»: sugiere quitar filtros cuando hay alguno activo. */
export function EstadoSinResultados({
  consulta,
  hayFiltros,
  onQuitarFiltros,
}: Props) {
  const titulo =
    consulta !== ""
      ? `No encontramos resultados para «${consulta}»`
      : hayFiltros
        ? "No hay publicaciones con esos filtros"
        : "Aún no hay publicaciones";
  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo} accessibilityRole="header">
        {titulo}
      </Text>
      <Text style={styles.texto}>
        {hayFiltros
          ? "Quite algún filtro o pruebe con otras palabras."
          : "Pruebe con otras palabras o revise la ortografía."}
      </Text>
      {hayFiltros ? (
        <Pressable
          onPress={onQuitarFiltros}
          accessibilityRole="button"
          accessibilityLabel="Quitar filtros"
          style={styles.accion}
        >
          <Text style={styles.accionTexto}>Quitar filtros</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: spacing.md, paddingVertical: spacing.lg },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  texto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  accion: { minHeight: MIN_TOUCH, justifyContent: "center" },
  accionTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
