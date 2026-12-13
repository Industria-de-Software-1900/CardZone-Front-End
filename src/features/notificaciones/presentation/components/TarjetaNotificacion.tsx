import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatearFecha } from "../../../../core/format/fecha";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  sizes,
  spacing,
} from "../../../../theme/tokens";
import {
  estaLeida,
  type Notificacion,
} from "../../domain/entities/Notificacion";

interface Props {
  notificacion: Notificacion;
  onAbrir: (notificacion: Notificacion) => void;
}

/** Un aviso; «Nuevo» (texto, no solo color) y punto indican que no se ha leído. */
export function TarjetaNotificacion({ notificacion: n, onAbrir }: Props) {
  const leida = estaLeida(n);
  return (
    <Pressable
      onPress={() => onAbrir(n)}
      accessibilityRole="button"
      accessibilityLabel={`${leida ? "" : "Nuevo. "}${n.titulo}. ${n.texto}`}
      style={[styles.tarjeta, !leida && styles.sinLeer]}
    >
      <View style={styles.cabecera}>
        {leida ? null : <View style={styles.punto} />}
        <Text style={styles.titulo} numberOfLines={2}>
          {n.titulo}
        </Text>
        {leida ? null : <Text style={styles.nuevo}>Nuevo</Text>}
      </View>
      <Text style={styles.texto}>{n.texto}</Text>
      <Text style={styles.fecha}>{formatearFecha(n.creadaEn)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    minHeight: MIN_TOUCH,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  sinLeer: { borderColor: colors.primary },
  cabecera: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  punto: {
    width: sizes.punto,
    height: sizes.punto,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  titulo: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  nuevo: {
    color: colors.primary,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
  },
  texto: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.body,
  },
  fecha: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
});
