import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { EstadoPublicacion } from "../../domain/entities/MiPublicacion";
import {
  etiquetaEstado,
  tonoEstado,
  type TonoEstado,
} from "../../domain/services/estadoPublicacion";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";

const FONDO: Record<TonoEstado, string> = {
  exito: colors.success,
  aviso: colors.condition,
  info: colors.primary,
  neutro: colors.border,
};
/** El amarillo pide texto oscuro para mantener el contraste. */
const TEXTO: Record<TonoEstado, string> = {
  exito: colors.onPrimary,
  aviso: colors.background,
  info: colors.onPrimary,
  neutro: colors.text,
};

/** Etiqueta de estado: siempre con texto, el color solo refuerza. */
export function EtiquetaEstado({ estado }: { estado: EstadoPublicacion }) {
  const tono = tonoEstado(estado);
  return (
    <View
      style={[styles.etiqueta, { backgroundColor: FONDO[tono] }]}
      accessibilityLabel={`Estado: ${etiquetaEstado(estado)}`}
    >
      <Text style={[styles.texto, { color: TEXTO[tono] }]}>
        {etiquetaEstado(estado)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  etiqueta: {
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  texto: { fontFamily: fonts.label, fontSize: fontSizes.label },
});
