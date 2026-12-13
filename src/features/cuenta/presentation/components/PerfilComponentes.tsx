import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { EtiquetaCondicion } from "../../../../components/EtiquetaCondicion";
import { formatearPrecio } from "../../../../core/format/moneda";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";
import { type AnuncioPerfil, iniciales } from "../../domain/Cuenta";

/** Foto de perfil o el avatar genérico del diseño (iniciales sobre el color primario). */
export function AvatarPerfil({
  fotoUrl,
  nombre,
  tamano = 64,
}: {
  fotoUrl: string | null;
  nombre: string;
  tamano?: number;
}) {
  const forma = { width: tamano, height: tamano, borderRadius: tamano / 2 };
  return fotoUrl ? (
    <Image
      source={{ uri: fotoUrl }}
      style={[styles.avatar, forma]}
      accessibilityLabel={`Foto de ${nombre}`}
    />
  ) : (
    <View
      style={[styles.avatar, styles.generico, forma]}
      accessibilityLabel="Avatar genérico de perfil"
    >
      <Text style={[styles.iniciales, { fontSize: tamano / 3 }]}>
        {iniciales(nombre)}
      </Text>
    </View>
  );
}

export function GrillaAnuncios({
  anuncios,
  onAbrir,
  vacio = "No hay anuncios activos.",
}: {
  anuncios: AnuncioPerfil[];
  onAbrir?: (id: string) => void;
  vacio?: string;
}) {
  if (anuncios.length === 0) return <Text style={styles.vacio}>{vacio}</Text>;
  return (
    <View style={styles.grilla}>
      {anuncios.map((a) => (
        <Pressable
          key={a.id}
          style={styles.tarjeta}
          onPress={() => onAbrir?.(a.id)}
          accessibilityRole="button"
          accessibilityLabel={a.titulo}
        >
          <View>
            {a.fotoUrl ? (
              <Image
                source={{ uri: a.fotoUrl }}
                style={styles.foto}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.foto, styles.sinFoto]}>
                <Text style={styles.vacio}>Sin foto</Text>
              </View>
            )}
            {a.condicion ? (
              <View style={styles.condicion}>
                <EtiquetaCondicion codigo={a.condicion} />
              </View>
            ) : null}
          </View>
          <Text style={styles.titulo} numberOfLines={1}>
            {a.titulo}
          </Text>
          <Text style={styles.precio}>{formatearPrecio(a.precio)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { backgroundColor: colors.surface },
  generico: {
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  iniciales: { color: colors.text, fontFamily: fonts.h1 },
  grilla: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  tarjeta: { width: "47%" },
  foto: {
    width: "100%",
    aspectRatio: 0.72,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    marginBottom: spacing.xs,
  },
  sinFoto: { alignItems: "center", justifyContent: "center" },
  condicion: { position: "absolute", top: spacing.xs, left: spacing.xs },
  titulo: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.bodySmall,
  },
  precio: {
    color: colors.primary,
    fontFamily: fonts.bold,
    fontSize: fontSizes.bodySmall,
    marginTop: 2,
  },
  vacio: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
  },
});
