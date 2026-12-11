import React from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { EsqueletoTarjeta } from "../../../../components/Esqueleto";
import { TarjetaPublicacion } from "../../../../components/TarjetaPublicacion";
import { colors, fontSizes, fonts, spacing } from "../../../../theme/tokens";
import type { TarjetaPublicacion as Tarjeta } from "../../domain/entities/Publicacion";

export const ANCHO_TARJETA_CARRUSEL = 150;

interface Props {
  titulo: string;
  publicaciones?: Tarjeta[];
  /** Muestra tarjetas esqueleto. */
  cargando?: boolean;
  onAbrir: (id: string) => void;
  onVerTodo?: () => void;
}

/** Sección horizontal de la portada (y de "Productos similares"). */
export function CarruselPublicaciones({
  titulo,
  publicaciones = [],
  cargando = false,
  onAbrir,
  onVerTodo,
}: Props) {
  return (
    <View style={styles.seccion}>
      <View style={styles.cabecera}>
        <Text style={styles.titulo} accessibilityRole="header">
          {titulo}
        </Text>
        {onVerTodo && !cargando ? (
          <Pressable
            onPress={onVerTodo}
            hitSlop={8}
            accessibilityRole="link"
            accessibilityLabel={`Ver todo ${titulo}`}
          >
            <Text style={styles.verTodo}>Ver todo ›</Text>
          </Pressable>
        ) : null}
      </View>

      {cargando ? (
        <View style={styles.fila}>
          {[0, 1, 2].map((i) => (
            <EsqueletoTarjeta key={i} ancho={ANCHO_TARJETA_CARRUSEL} />
          ))}
        </View>
      ) : publicaciones.length === 0 ? (
        <Text style={styles.vacio}>Aún no hay anuncios en esta sección.</Text>
      ) : (
        <FlatList
          horizontal
          data={publicaciones}
          keyExtractor={(p) => p.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => (
            <TarjetaPublicacion
              publicacion={item}
              onPress={onAbrir}
              ancho={ANCHO_TARJETA_CARRUSEL}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  seccion: { gap: spacing.md },
  cabecera: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
  },
  titulo: { color: colors.text, fontFamily: fonts.h2, fontSize: fontSizes.h2 },
  verTodo: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.body,
  },
  fila: {
    flexDirection: "row",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    overflow: "hidden",
  },
  lista: { gap: spacing.md, paddingHorizontal: spacing.lg },
  vacio: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    paddingHorizontal: spacing.lg,
  },
});
