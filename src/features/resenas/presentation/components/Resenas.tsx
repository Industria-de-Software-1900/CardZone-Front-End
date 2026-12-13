import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { EstrellasRating } from "../../../../components/EstrellasRating";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TextField } from "../../../../components/TextField";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import {
  COMENTARIO_MAXIMO,
  ESTRELLAS_MAX,
  etiquetaEstrellas,
  textoPromedio,
} from "../../domain/Resena";
import { useDependenciasResenas } from "../DependenciasResenas";
import { useCalificarPedido, useResenasUsuario } from "../hooks/useResenas";

/** Estrellas tocables de 1 a 5. */
export function SelectorEstrellas({
  valor,
  onCambiar,
}: {
  valor: number;
  onCambiar: (n: number) => void;
}) {
  return (
    <View style={styles.fila} accessibilityRole="radiogroup">
      {Array.from({ length: ESTRELLAS_MAX }, (_, i) => i + 1).map((n) => (
        <Pressable
          key={n}
          onPress={() => onCambiar(n)}
          style={styles.estrellaToque}
          accessibilityRole="radio"
          accessibilityState={{ selected: valor === n }}
          accessibilityLabel={`${n} ${n === 1 ? "estrella" : "estrellas"}`}
        >
          <Text style={[styles.estrella, n <= valor && styles.estrellaActiva]}>
            {n <= valor ? "★" : "☆"}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Formulario que aparece al completar un pedido (HU-08.1). */
export function FormularioCalificacion({
  pedidoId,
  contraparte,
}: {
  pedidoId: string;
  contraparte?: string;
}) {
  const f = useCalificarPedido(useDependenciasResenas(), pedidoId);

  if (f.enviado)
    return (
      <View style={styles.tarjeta}>
        <Text style={styles.subtitulo} accessibilityRole="alert">
          {f.error ?? "¡Gracias por tu calificación!"}
        </Text>
      </View>
    );

  return (
    <View style={styles.tarjeta}>
      <Text style={styles.subtitulo} accessibilityRole="header">
        Califica a {contraparte ?? "la otra parte"}
      </Text>
      <Text style={styles.secundario}>
        Tu calificación ayuda a otros a comprar y vender con confianza.
      </Text>
      <SelectorEstrellas valor={f.estrellas} onCambiar={f.elegirEstrellas} />
      {f.estrellas > 0 ? (
        <Text style={styles.secundario}>{etiquetaEstrellas(f.estrellas)}</Text>
      ) : null}
      <TextField
        label="Comentario (opcional)"
        value={f.comentario}
        onChangeText={f.setComentario}
        placeholder="¿Cómo fue tu experiencia?"
        hint={`${f.comentario.length}/${COMENTARIO_MAXIMO}`}
        maxLength={COMENTARIO_MAXIMO}
        multiline
      />
      {f.error ? (
        <Text style={styles.error} accessibilityRole="alert">
          {f.error}
        </Text>
      ) : null}
      <PrimaryButton
        title="Enviar calificación"
        onPress={() => void f.enviar()}
        loading={f.enviando}
        disabled={f.estrellas === 0}
      />
    </View>
  );
}

/** Promedios como vendedor y comprador, y ventas completadas. */
export function ReputacionPerfil({
  vendedor,
  comprador,
  ventas,
}: {
  vendedor: number | null;
  comprador: number | null;
  ventas: number;
}) {
  return (
    <View style={styles.reputacion}>
      {(
        [
          ["Como vendedor", vendedor],
          ["Como comprador", comprador],
        ] as const
      ).map(([titulo, promedio]) => (
        <View key={titulo} style={styles.metrica}>
          <Text style={styles.secundario}>{titulo}</Text>
          <Text style={styles.valor}>{textoPromedio(promedio)}</Text>
          {promedio !== null ? (
            <EstrellasRating valor={promedio} tamano={13} />
          ) : null}
        </View>
      ))}
      <View style={styles.metrica}>
        <Text style={styles.secundario}>Ventas completadas</Text>
        <Text style={styles.valor}>{ventas}</Text>
      </View>
    </View>
  );
}

/** Reseñas recibidas, con "Ver más". */
export function ListaResenas({ usuarioId }: { usuarioId: string }) {
  const r = useResenasUsuario(useDependenciasResenas(), usuarioId);

  if (r.cargando)
    return (
      <ActivityIndicator
        color={colors.primary}
        accessibilityLabel="Cargando reseñas"
      />
    );
  if (r.mensajeError && r.items.length === 0)
    return (
      <View style={styles.bloque}>
        <Text style={styles.secundario}>{r.mensajeError}</Text>
        <Pressable onPress={r.reintentar} accessibilityRole="button">
          <Text style={styles.enlace}>Reintentar</Text>
        </Pressable>
      </View>
    );
  if (r.items.length === 0)
    return <Text style={styles.secundario}>Todavía no tiene reseñas.</Text>;

  return (
    <View style={styles.bloque}>
      {r.items.map((resena) => (
        <View key={resena.id} style={styles.resena}>
          <View style={styles.cabecera}>
            <Text style={styles.autor}>{resena.autor.nombre}</Text>
            <Text style={styles.secundario}>
              {resena.rol === "Vendedor" ? "Compró" : "Le vendió"}
              {resena.creadoEn
                ? ` · ${resena.creadoEn.toLocaleDateString("es-HN")}`
                : ""}
            </Text>
          </View>
          <EstrellasRating valor={resena.estrellas} tamano={15} />
          {resena.comentario ? (
            <Text style={styles.comentario}>{resena.comentario}</Text>
          ) : null}
        </View>
      ))}
      {r.hayMas ? (
        <Pressable
          onPress={r.cargarMas}
          disabled={r.cargandoMas}
          accessibilityRole="button"
          style={styles.verMas}
        >
          <Text style={styles.enlace}>
            {r.cargandoMas
              ? "Cargando…"
              : `Ver más (${r.total - r.items.length})`}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: "row", gap: spacing.xs },
  estrellaToque: {
    minWidth: MIN_TOUCH,
    minHeight: MIN_TOUCH,
    alignItems: "center",
    justifyContent: "center",
  },
  estrella: { fontSize: 32, color: colors.textSecondary },
  estrellaActiva: { color: "#FACC15" },
  tarjeta: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  subtitulo: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: fontSizes.body,
  },
  secundario: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  error: {
    color: colors.error,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  reputacion: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  metrica: {
    flexGrow: 1,
    flexBasis: 100,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    alignItems: "center",
    gap: 2,
  },
  valor: { color: colors.text, fontFamily: fonts.h1, fontSize: fontSizes.h2 },
  bloque: { gap: spacing.md },
  resena: {
    gap: 4,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cabecera: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  autor: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.bodySmall,
  },
  comentario: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
    lineHeight: 18,
  },
  verMas: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  enlace: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.small,
  },
});
