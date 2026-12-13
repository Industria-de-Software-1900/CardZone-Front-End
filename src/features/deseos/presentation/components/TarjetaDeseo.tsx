import React from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { formatearPrecio } from "../../../../core/format/moneda";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  sizes,
  spacing,
} from "../../../../theme/tokens";
import type { Deseo } from "../../domain/entities/Deseo";

interface Props {
  deseo: Deseo;
  quitando: boolean;
  error?: string;
  onAbrir: (publicacionId: string) => void;
  onQuitar: (deseo: Deseo) => void;
}

/** Anuncio de la lista de deseos; si ya no está activo se marca «No disponible». */
export function TarjetaDeseo({
  deseo: d,
  quitando,
  error,
  onAbrir,
  onQuitar,
}: Props) {
  return (
    <View style={styles.tarjeta}>
      <Pressable
        onPress={() => onAbrir(d.publicacionId)}
        accessibilityRole="button"
        accessibilityLabel={`${d.titulo}, ${formatearPrecio(d.precio)}${d.disponible ? "" : ", no disponible"}. Ver anuncio`}
        style={styles.resumen}
      >
        <View style={styles.foto}>
          {d.fotoUrl ? (
            <Image
              source={{ uri: d.fotoUrl }}
              style={styles.imagen}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.sinFoto}>Sin foto</Text>
          )}
        </View>
        <View style={styles.datos}>
          <Text style={styles.titulo} numberOfLines={2}>
            {d.titulo}
          </Text>
          <Text style={styles.precio}>{formatearPrecio(d.precio)}</Text>
          {d.disponible ? null : (
            <View style={styles.etiqueta}>
              <Text style={styles.etiquetaTexto}>No disponible</Text>
            </View>
          )}
        </View>
      </Pressable>

      <View style={styles.acciones}>
        <Pressable
          onPress={() => onQuitar(d)}
          disabled={quitando}
          accessibilityRole="button"
          accessibilityLabel="Quitar de la lista de deseos"
          accessibilityState={{ disabled: quitando, busy: quitando }}
          style={[styles.boton, quitando && styles.inactivo]}
        >
          <Text style={styles.botonTexto}>Quitar</Text>
        </Pressable>
        {quitando ? (
          <ActivityIndicator
            color={colors.primary}
            accessibilityLabel="Procesando"
          />
        ) : null}
      </View>
      <ErrorMessage message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  resumen: { flexDirection: "row", gap: spacing.md },
  foto: {
    width: sizes.miniatura,
    height: sizes.miniatura,
    borderRadius: radius.sm,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  imagen: { width: "100%", height: "100%" },
  sinFoto: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
  datos: { flex: 1, gap: spacing.xs },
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
  etiqueta: {
    alignSelf: "flex-start",
    backgroundColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  etiquetaTexto: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
  },
  acciones: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  boton: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inactivo: { opacity: 0.5 },
  botonTexto: {
    color: colors.error,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
