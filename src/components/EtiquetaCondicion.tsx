import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { nivelCondicion, textoCondicion } from "../core/condicion/condicion";
import {
  colors,
  coloresCondicion,
  fonts,
  fontSizes,
  radius,
  spacing,
} from "../theme/tokens";

interface Props {
  codigo: string;
  /** Antepone ✓ cuando la condición la confirmó un verificador. */
  verificada?: boolean;
  tamano?: "sm" | "md";
}

/** Etiqueta de condición (NM, LP…) con el color de su nivel en la escala única. */
export function EtiquetaCondicion({
  codigo,
  verificada = false,
  tamano = "sm",
}: Props) {
  if (!codigo) return null;
  const nivel = nivelCondicion(codigo);
  const texto = textoCondicion(codigo);
  return (
    <View
      accessibilityLabel={`Condición ${texto}${verificada ? ", verificada" : ""}`}
      style={[
        styles.etiqueta,
        tamano === "md" && styles.grande,
        { backgroundColor: nivel ? coloresCondicion[nivel] : colors.border },
      ]}
    >
      <Text
        style={[
          styles.texto,
          tamano === "md" && styles.textoGrande,
          !nivel && styles.textoNeutro,
        ]}
      >
        {verificada ? `✓ ${texto}` : texto}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  etiqueta: {
    alignSelf: "flex-start",
    borderRadius: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  grande: { borderRadius: radius.sm, paddingHorizontal: spacing.md },
  texto: {
    color: colors.background,
    fontFamily: fonts.bold,
    fontSize: fontSizes.label,
    letterSpacing: 0.4,
  },
  textoGrande: { fontSize: fontSizes.body },
  textoNeutro: { color: colors.text },
});
