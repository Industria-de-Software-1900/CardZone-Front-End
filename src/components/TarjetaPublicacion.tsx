import React, { memo } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { formatearPrecio } from "../core/format/moneda";
import { colors, fontSizes, fonts, radius, spacing } from "../theme/tokens";

export interface DatosTarjetaPublicacion {
  id: string;
  titulo: string;
  precio: number | null;
  fotoUrl: string | null;
  condicion: string;
  verificada: boolean;
  ciudad?: string;
}

interface Props {
  publicacion: DatosTarjetaPublicacion;
  onPress: (id: string) => void;
  /** Ancho fijo (carruseles). Sin él ocupa el ancho de su contenedor (cuadrículas). */
  ancho?: number;
}

/** Tarjeta reutilizable de anuncio: foto, condición, título y precio. */
export const TarjetaPublicacion = memo(function TarjetaPublicacion({
  publicacion: p,
  onPress,
  ancho,
}: Props) {
  return (
    <Pressable
      onPress={() => onPress(p.id)}
      accessibilityRole="button"
      accessibilityLabel={`${p.titulo}, ${formatearPrecio(p.precio)}, condición ${p.condicion}${p.verificada ? ", verificada" : ""}`}
      style={({ pressed }) => [
        styles.tarjeta,
        ancho ? { width: ancho } : styles.flexible,
        pressed && styles.presionada,
      ]}
    >
      <View style={styles.portada}>
        {p.fotoUrl ? (
          <Image
            source={{ uri: p.fotoUrl }}
            style={styles.imagen}
            resizeMode="cover"
          />
        ) : (
          <Text style={styles.sinFoto}>Sin foto</Text>
        )}
        {p.condicion ? (
          <View style={[styles.etiqueta, p.verificada && styles.verificada]}>
            <Text style={styles.etiquetaTexto}>
              {p.verificada ? `✓ ${p.condicion}` : p.condicion}
            </Text>
          </View>
        ) : null}
      </View>
      <View style={styles.cuerpo}>
        <Text style={styles.titulo} numberOfLines={2}>
          {p.titulo}
        </Text>
        <Text style={styles.precio}>{formatearPrecio(p.precio)}</Text>
        {p.ciudad ? (
          <Text style={styles.ciudad} numberOfLines={1}>
            {p.ciudad}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  flexible: { flex: 1 },
  presionada: { opacity: 0.85 },
  portada: {
    width: "100%",
    aspectRatio: 3 / 4,
    backgroundColor: colors.inputBackground,
    alignItems: "center",
    justifyContent: "center",
  },
  imagen: { width: "100%", height: "100%" },
  sinFoto: {
    color: colors.placeholder,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
  etiqueta: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.condition,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  verificada: { backgroundColor: colors.trade },
  etiquetaTexto: {
    color: colors.background,
    fontFamily: fonts.button,
    fontSize: 11,
  },
  cuerpo: { padding: spacing.sm, gap: 2 },
  titulo: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.bodySmall,
    minHeight: 32,
  },
  precio: {
    color: colors.primary,
    fontFamily: fonts.price,
    fontSize: fontSizes.price,
  },
  ciudad: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: 11,
  },
});
