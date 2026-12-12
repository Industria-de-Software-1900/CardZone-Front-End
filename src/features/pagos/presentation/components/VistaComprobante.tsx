import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import { esPdf } from "../../domain/entities/PagoPedido";

export interface ArchivoVisible {
  uri: string;
  mimeType: string;
  nombre: string;
  tamanoBytes?: number | null;
}

const tamanoLegible = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** Miniatura de la imagen o tarjeta del PDF; al tocarla abre el visor. */
export function VistaComprobante({
  archivo,
  onAbrir,
}: {
  archivo: ArchivoVisible;
  onAbrir?: () => void;
}) {
  const pdf = esPdf(archivo.mimeType);
  return (
    <Pressable
      onPress={onAbrir}
      disabled={!onAbrir}
      accessibilityRole={onAbrir ? "button" : "image"}
      accessibilityLabel={
        onAbrir
          ? `Ver comprobante ${archivo.nombre} en pantalla completa`
          : `Comprobante ${archivo.nombre}`
      }
      style={styles.contenedor}
    >
      {pdf ? (
        <View style={styles.pdf}>
          <Text style={styles.pdfIcono}>📄</Text>
          <View style={styles.pdfTextos}>
            <Text style={styles.nombre} numberOfLines={1}>
              {archivo.nombre}
            </Text>
            <Text style={styles.detalle}>
              PDF
              {archivo.tamanoBytes
                ? ` · ${tamanoLegible(archivo.tamanoBytes)}`
                : ""}
            </Text>
          </View>
        </View>
      ) : (
        <Image
          source={{ uri: archivo.uri }}
          style={styles.imagen}
          resizeMode="cover"
        />
      )}
      {onAbrir ? (
        <Text style={styles.ver}>⤢ Ver en pantalla completa</Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    overflow: "hidden",
  },
  imagen: { width: "100%", height: 220 },
  pdf: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    minHeight: MIN_TOUCH,
  },
  pdfIcono: { fontSize: 32 },
  pdfTextos: { flex: 1, gap: spacing.xs },
  nombre: { color: colors.text, fontFamily: fonts.label, fontSize: 14 },
  detalle: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  ver: {
    color: colors.primary,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
    textAlign: "center",
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
