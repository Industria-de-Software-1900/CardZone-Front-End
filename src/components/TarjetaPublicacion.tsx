import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, fonts, radius, spacing } from "../theme/tokens";

interface Props {
  titulo: string;
  /** Precio ya formateado (`L 3,500.00`) o `Acepta trade`. */
  precioTexto: string;
  /** Código de condición (`NM`, `LP`…); se muestra como etiqueta. */
  condicion?: string;
  fotoUrl: string | null;
  /** Dato secundario (ciudad, vendedor verificado…). */
  detalle?: string;
  onPress: () => void;
}

/** Tarjeta de anuncio de Figma: foto grande, título, precio en Orbitron y etiqueta de condición. */
export function TarjetaPublicacion({
  titulo,
  precioTexto,
  condicion,
  fotoUrl,
  detalle,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[
        titulo,
        precioTexto,
        condicion ? `condición ${condicion}` : "",
        detalle ?? "",
      ]
        .filter(Boolean)
        .join(", ")}
      style={({ pressed }) => [styles.tarjeta, pressed && styles.presionada]}
    >
      <View>
        {fotoUrl ? (
          <Image
            source={{ uri: fotoUrl }}
            style={styles.foto}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.foto, styles.sinFoto]}>
            <Text style={styles.sinFotoTexto}>Sin foto</Text>
          </View>
        )}
        {condicion ? <Text style={styles.condicion}>{condicion}</Text> : null}
      </View>
      <Text style={styles.titulo} numberOfLines={1}>
        {titulo}
      </Text>
      <Text style={styles.precio}>{precioTexto}</Text>
      {detalle ? (
        <Text style={styles.detalle} numberOfLines={1}>
          {detalle}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: { flex: 1, gap: spacing.xs },
  presionada: { opacity: 0.85 },
  foto: {
    width: "100%",
    aspectRatio: 0.72,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sinFoto: {
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  sinFotoTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
  condicion: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.sm,
    overflow: "hidden",
    backgroundColor: colors.background,
    color: colors.condition,
    borderWidth: 1,
    borderColor: colors.condition,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
  },
  precio: {
    color: colors.primary,
    fontFamily: fonts.price,
    fontSize: fontSizes.price,
  },
  detalle: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
});
