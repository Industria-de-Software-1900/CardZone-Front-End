import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { formatearLempiras } from "../../../../core/format/moneda";
import type { AnuncioConversacion } from "../../domain/entities/Conversacion";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  sizes,
  spacing,
} from "../../../../theme/tokens";

/** Anuncio de la conversación, fijo arriba del chat; al tocarlo abre el detalle. */
export function AnuncioFijo({
  anuncio,
  onAbrir,
}: {
  anuncio: AnuncioConversacion;
  onAbrir: () => void;
}) {
  return (
    <Pressable
      onPress={onAbrir}
      accessibilityRole="button"
      accessibilityLabel={`Ver anuncio ${anuncio.titulo}`}
      style={styles.contenedor}
    >
      {anuncio.fotoUrl ? (
        <Image
          source={{ uri: anuncio.fotoUrl }}
          style={styles.foto}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <View style={[styles.foto, styles.sinFoto]}>
          <Text style={styles.sinFotoIcono}>🃏</Text>
        </View>
      )}
      <View style={styles.texto}>
        <Text style={styles.titulo} numberOfLines={1}>
          {anuncio.titulo}
        </Text>
        {anuncio.precio !== null ? (
          <Text style={styles.precio}>{formatearLempiras(anuncio.precio)}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: MIN_TOUCH,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  foto: {
    width: sizes.avatar,
    height: sizes.avatar,
    borderRadius: radius.md,
  },
  sinFoto: {
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  sinFotoIcono: { fontSize: fontSizes.icon },
  texto: { flex: 1, gap: spacing.xs },
  titulo: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  precio: {
    color: colors.primary,
    fontFamily: fonts.price,
    fontSize: fontSizes.price,
  },
});
