import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { formatearLempiras } from "../../../../core/format/moneda";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";
import type { ResultadoBusqueda } from "../../domain/entities/ResultadoBusqueda";

const MODALIDAD: Record<string, string> = {
  Venta: "Venta",
  Trade: "Trade",
  VentaTrade: "Venta o trade",
};

const LADO_FOTO = 96;

export function TarjetaResultado({
  resultado,
}: {
  resultado: ResultadoBusqueda;
}) {
  const condicion =
    resultado.condicionVerificada ?? resultado.condicionDeclarada;
  const detalle = [resultado.ciudad, condicion].filter(Boolean).join(" · ");
  const { vendedor } = resultado;

  return (
    <View
      style={styles.tarjeta}
      accessible
      accessibilityLabel={`${resultado.titulo}, ${
        resultado.precio === null
          ? "solo trade"
          : formatearLempiras(resultado.precio)
      }`}
    >
      {resultado.fotoPrincipal ? (
        <Image
          source={{ uri: resultado.fotoPrincipal }}
          style={styles.foto}
          resizeMode="cover"
          accessibilityLabel={`Foto de ${resultado.titulo}`}
        />
      ) : (
        <View style={[styles.foto, styles.sinFoto]}>
          <Text style={styles.sinFotoTexto}>Sin foto</Text>
        </View>
      )}

      <View style={styles.datos}>
        <Text style={styles.titulo} numberOfLines={2}>
          {resultado.titulo}
        </Text>
        <Text style={styles.precio}>
          {resultado.precio === null
            ? "Acepta trade"
            : formatearLempiras(resultado.precio)}
        </Text>
        {detalle ? (
          <Text style={styles.detalle} numberOfLines={1}>
            {detalle}
          </Text>
        ) : null}
        <View style={styles.fila}>
          <Text style={styles.etiqueta}>
            {MODALIDAD[resultado.modalidad] ?? resultado.modalidad}
          </Text>
          {vendedor.nombreUsuario ? (
            <Text style={styles.vendedor} numberOfLines={1}>
              {vendedor.nombreUsuario}
              {vendedor.identidadVerificada ? " · ✓ Verificado" : ""}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flexDirection: "row",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  foto: { width: LADO_FOTO, height: LADO_FOTO, borderRadius: radius.md },
  sinFoto: {
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  sinFotoTexto: {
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
  detalle: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
  fila: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  etiqueta: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  vendedor: {
    flex: 1,
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
});
