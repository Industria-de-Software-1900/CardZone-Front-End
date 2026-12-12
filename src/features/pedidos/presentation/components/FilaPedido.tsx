import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { formatearLempiras } from "../../../../core/format/moneda";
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
  etiquetaEstado,
  formatearFechaPedido,
  tonoEstado,
  type PedidoResumen,
  type TipoHistorial,
  type TonoEstado,
} from "../../domain/entities/Pedido";

const COLOR_TONO: Record<TonoEstado, string> = {
  exito: colors.success,
  problema: colors.error,
  enCurso: colors.primary,
};

export function BadgeEstado({ estado }: { estado: PedidoResumen["estado"] }) {
  const color = COLOR_TONO[tonoEstado(estado)];
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={[styles.badgeTexto, { color }]}>
        {etiquetaEstado(estado)}
      </Text>
    </View>
  );
}

/** Fila del historial: foto, título, contraparte, fecha, total y estado. */
export function FilaPedido({
  pedido,
  tipo,
  onPress,
}: {
  pedido: PedidoResumen;
  tipo: TipoHistorial;
  onPress: () => void;
}) {
  const rol = tipo === "compras" ? "Vendedor" : "Comprador";
  const fecha = formatearFechaPedido(pedido.creadoEn);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${pedido.titulo}, ${etiquetaEstado(pedido.estado)}. Ver seguimiento`}
      style={({ pressed }) => [styles.fila, pressed && styles.presionada]}
    >
      {pedido.fotoUrl ? (
        <Image source={{ uri: pedido.fotoUrl }} style={styles.foto} />
      ) : (
        <View style={[styles.foto, styles.sinFoto]}>
          <Text style={styles.sinFotoIcono}>🃏</Text>
        </View>
      )}
      <View style={styles.cuerpo}>
        <Text style={styles.titulo} numberOfLines={2}>
          {pedido.titulo}
        </Text>
        {pedido.contraparte ? (
          <Text style={styles.secundario} numberOfLines={1}>
            {rol}: {pedido.contraparte}
          </Text>
        ) : null}
        {fecha ? <Text style={styles.secundario}>{fecha}</Text> : null}
        <View style={styles.pie}>
          <Text style={styles.total}>{formatearLempiras(pedido.total)}</Text>
          <BadgeEstado estado={pedido.estado} />
        </View>
      </View>
      <Text style={styles.chevron}>›</Text>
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
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  presionada: { opacity: 0.8 },
  foto: {
    width: sizes.miniatura,
    height: sizes.miniatura,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  sinFoto: { alignItems: "center", justifyContent: "center" },
  sinFotoIcono: { fontSize: fontSizes.icon },
  cuerpo: { flex: 1, gap: spacing.xs },
  titulo: { color: colors.text, fontFamily: fonts.label, fontSize: 14 },
  secundario: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  pie: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    flexWrap: "wrap",
    marginTop: spacing.xs,
  },
  total: {
    color: colors.primary,
    fontFamily: fonts.price,
    fontSize: fontSizes.price,
  },
  badge: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  badgeTexto: { fontFamily: fonts.label, fontSize: fontSizes.label },
  chevron: { color: colors.textSecondary, fontSize: fontSizes.icon },
});
