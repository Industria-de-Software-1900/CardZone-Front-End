import React from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { TarjetaPublicacion } from "../../../../components/TarjetaPublicacion";
import { formatearLempiras } from "../../../../core/format/moneda";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  spacing,
} from "../../../../theme/tokens";
import type { SeccionPortada } from "../../domain/entities/Portada";

const ANCHO_TARJETA = 152;

interface Props {
  seccion: SeccionPortada;
  onVerTodo: (categoriaId: number) => void;
  onAbrirAnuncio: (id: string) => void;
  onReintentar: () => void;
}

/** Fila de la portada: título, «Ver todo» y carrusel horizontal de tarjetas. */
export function CarruselSeccion({
  seccion,
  onVerTodo,
  onAbrirAnuncio,
  onReintentar,
}: Props) {
  const { categoria } = seccion;
  return (
    <View style={styles.seccion}>
      <View style={styles.cabecera}>
        <Text style={styles.titulo} accessibilityRole="header">
          {categoria.nombre}
        </Text>
        <Pressable
          onPress={() => onVerTodo(categoria.id)}
          accessibilityRole="button"
          accessibilityLabel={`Ver todo en ${categoria.nombre}`}
          style={styles.verTodo}
        >
          <Text style={styles.verTodoTexto}>Ver todo</Text>
        </Pressable>
      </View>

      {seccion.fallo ? (
        <View>
          <ErrorMessage message="No se pudieron cargar estos anuncios." />
          <Pressable
            onPress={onReintentar}
            accessibilityRole="button"
            accessibilityLabel={`Reintentar ${categoria.nombre}`}
            style={styles.verTodo}
          >
            <Text style={styles.verTodoTexto}>Reintentar</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          horizontal
          data={seccion.anuncios}
          keyExtractor={(a) => a.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => (
            <View style={styles.celda}>
              <TarjetaPublicacion
                titulo={item.titulo}
                precioTexto={
                  item.precio === null
                    ? "Acepta trade"
                    : formatearLempiras(item.precio)
                }
                condicion={item.condicion || undefined}
                fotoUrl={item.fotoPrincipal}
                detalle={item.ciudad || undefined}
                onPress={() => onAbrirAnuncio(item.id)}
              />
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  seccion: { gap: spacing.sm },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  verTodo: {
    minHeight: MIN_TOUCH,
    minWidth: MIN_TOUCH,
    justifyContent: "center",
  },
  verTodoTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  lista: { gap: spacing.md },
  celda: { width: ANCHO_TARJETA },
});
