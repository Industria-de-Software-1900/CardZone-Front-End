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
import type { MiPublicacion } from "../../domain/entities/MiPublicacion";
import { accionesDePublicacion } from "../../domain/services/accionesDePublicacion";
import { etiquetaModalidad } from "../../domain/services/etiquetaModalidad";
import type { AccionPublicacion } from "../hooks/useMisPublicaciones";
import { EtiquetaEstado } from "./EtiquetaEstado";

interface Props {
  publicacion: MiPublicacion;
  accionEnCurso?: AccionPublicacion;
  error?: string;
  onAbrir: (id: string) => void;
  onEditar: (id: string) => void;
  onPausar: (publicacion: MiPublicacion) => void;
  onReactivar: (publicacion: MiPublicacion) => void;
  onEliminar: (publicacion: MiPublicacion) => void;
  /** Contenido extra bajo las acciones (p. ej. la verificación del artículo). */
  pie?: React.ReactNode;
}

interface BotonProps {
  texto: string;
  onPress: () => void;
  deshabilitado: boolean;
  peligro?: boolean;
}

function BotonAccion({ texto, onPress, deshabilitado, peligro }: BotonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityLabel={texto}
      accessibilityState={{ disabled: deshabilitado }}
      style={[styles.boton, deshabilitado && styles.botonInactivo]}
    >
      <Text style={[styles.botonTexto, peligro && styles.botonPeligro]}>
        {texto}
      </Text>
    </Pressable>
  );
}

/** Tarjeta de un anuncio del vendedor: foto, estado, precio y acciones. */
export function TarjetaMiPublicacion({
  publicacion: p,
  accionEnCurso,
  error,
  onAbrir,
  onEditar,
  onPausar,
  onReactivar,
  onEliminar,
  pie,
}: Props) {
  const acciones = accionesDePublicacion(p.estado);
  const ocupada = accionEnCurso !== undefined;
  const hayAcciones =
    acciones.editar ||
    acciones.pausar ||
    acciones.reactivar ||
    acciones.eliminar;

  return (
    <View style={styles.tarjeta}>
      <Pressable
        onPress={() => onAbrir(p.id)}
        accessibilityRole="button"
        accessibilityLabel={`${p.titulo}, ${formatearPrecio(p.precio)}. Ver anuncio`}
        style={styles.resumen}
      >
        <View style={styles.foto}>
          {p.fotoPrincipal ? (
            <Image
              source={{ uri: p.fotoPrincipal }}
              style={styles.imagen}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.sinFoto}>Sin foto</Text>
          )}
        </View>
        <View style={styles.datos}>
          <Text style={styles.titulo} numberOfLines={2}>
            {p.titulo}
          </Text>
          <Text style={styles.precio}>{formatearPrecio(p.precio)}</Text>
          <EtiquetaEstado estado={p.estado} />
          <Text style={styles.meta} numberOfLines={1}>
            {etiquetaModalidad(p.modalidad)} · {p.vistas}{" "}
            {p.vistas === 1 ? "vista" : "vistas"}
          </Text>
        </View>
      </Pressable>

      {hayAcciones ? (
        <View style={styles.acciones}>
          {acciones.editar ? (
            <BotonAccion
              texto="Editar"
              deshabilitado={ocupada}
              onPress={() => onEditar(p.id)}
            />
          ) : null}
          {acciones.pausar ? (
            <BotonAccion
              texto="Pausar"
              deshabilitado={ocupada}
              onPress={() => onPausar(p)}
            />
          ) : null}
          {acciones.reactivar ? (
            <BotonAccion
              texto="Reactivar"
              deshabilitado={ocupada}
              onPress={() => onReactivar(p)}
            />
          ) : null}
          {acciones.eliminar ? (
            <BotonAccion
              texto="Eliminar"
              peligro
              deshabilitado={ocupada}
              onPress={() => onEliminar(p)}
            />
          ) : null}
          {ocupada ? (
            <ActivityIndicator
              color={colors.primary}
              accessibilityLabel="Procesando"
            />
          ) : null}
        </View>
      ) : null}

      {pie}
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
  meta: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
  acciones: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
  boton: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  botonInactivo: { opacity: 0.5 },
  botonTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  botonPeligro: { color: colors.error },
});
