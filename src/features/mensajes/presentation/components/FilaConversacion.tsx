import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { ResumenConversacion } from "../../domain/entities/Conversacion";
import {
  formatearHoraConversacion,
  textoContador,
  textoUltimoMensaje,
} from "../../domain/services/conversacion";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  sizes,
  spacing,
} from "../../../../theme/tokens";

interface Props {
  conversacion: ResumenConversacion;
  ahora: Date;
  onAbrir: (id: string) => void;
}

/** Fila de la lista: foto del anuncio, último mensaje, hora y contador de no leídos. */
export function FilaConversacion({ conversacion: c, ahora, onAbrir }: Props) {
  const hora = c.ultimoMensajeEn
    ? formatearHoraConversacion(c.ultimoMensajeEn, ahora)
    : "";
  const sinLeer = c.noLeidos > 0;
  return (
    <Pressable
      onPress={() => onAbrir(c.id)}
      accessibilityRole="button"
      accessibilityLabel={`Conversación con ${c.interlocutor.nombre} sobre ${c.anuncio.titulo}${
        sinLeer ? `, ${c.noLeidos} sin leer` : ""
      }`}
      style={({ pressed }) => [styles.fila, pressed && styles.presionada]}
    >
      {c.anuncio.fotoUrl ? (
        <Image
          source={{ uri: c.anuncio.fotoUrl }}
          style={styles.foto}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <View style={[styles.foto, styles.sinFoto]}>
          <Text style={styles.sinFotoIcono}>🃏</Text>
        </View>
      )}

      <View style={styles.centro}>
        <Text style={styles.nombre} numberOfLines={1}>
          {c.interlocutor.nombre}
        </Text>
        <Text style={styles.anuncio} numberOfLines={1}>
          {c.anuncio.titulo}
        </Text>
        <Text
          style={[styles.ultimo, sinLeer && styles.ultimoSinLeer]}
          numberOfLines={1}
        >
          {textoUltimoMensaje(c.ultimoMensaje)}
        </Text>
      </View>

      <View style={styles.derecha}>
        <Text style={styles.hora}>{hora}</Text>
        {sinLeer ? (
          <View style={styles.insignia}>
            <Text style={styles.insigniaTexto}>
              {textoContador(c.noLeidos)}
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fila: {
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
  presionada: { opacity: 0.8 },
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
  centro: { flex: 1, gap: spacing.xs },
  nombre: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  anuncio: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
  },
  ultimo: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  ultimoSinLeer: { color: colors.text, fontFamily: fonts.label },
  derecha: { alignItems: "flex-end", gap: spacing.sm },
  hora: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
  },
  insignia: {
    minWidth: sizes.insignia,
    height: sizes.insignia,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  insigniaTexto: {
    color: colors.onPrimary,
    fontFamily: fonts.button,
    fontSize: fontSizes.bodySmall,
  },
});
