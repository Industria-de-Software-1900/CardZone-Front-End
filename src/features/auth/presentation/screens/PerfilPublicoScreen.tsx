import React from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { EstrellasRating } from "../../../../components/EstrellasRating";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";
import { textoMiembroDesde } from "../../../cuenta/domain/Cuenta";
import {
  AvatarPerfil,
  GrillaAnuncios,
} from "../../../cuenta/presentation/components/PerfilComponentes";
import { useDependenciasCuenta } from "../../../cuenta/presentation/DependenciasCuenta";
import {
  ListaResenas,
  ReputacionPerfil,
} from "../../../resenas/presentation/components/Resenas";
import { usePerfilPublico } from "../../../cuenta/presentation/hooks/usePerfil";

interface Props {
  vendedorId: string;
  onVolver?: () => void;
  onAbrirAnuncio?: (publicacionId: string) => void;
}

/** Perfil público del vendedor (HU-01.5): sin datos privados. */
export function PerfilPublicoScreen({
  vendedorId,
  onVolver,
  onAbrirAnuncio,
}: Props) {
  const {
    datos: v,
    cargando,
    mensajeError,
    recargar,
  } = usePerfilPublico(useDependenciasCuenta(), vendedorId);

  return (
    <ScrollView
      style={styles.pantalla}
      contentContainerStyle={styles.contenedor}
      showsVerticalScrollIndicator={false}
    >
      {onVolver ? (
        <Pressable
          style={styles.botonVolver}
          onPress={onVolver}
          accessibilityRole="button"
        >
          <Text style={styles.textoVolver}>← Volver</Text>
        </Pressable>
      ) : null}

      {cargando ? (
        <ActivityIndicator
          color={colors.primary}
          accessibilityLabel="Cargando perfil"
        />
      ) : !v ? (
        <View style={styles.panel}>
          <Text style={styles.textoSecundario}>{mensajeError}</Text>
          <PrimaryButton title="Reintentar" onPress={recargar} />
        </View>
      ) : (
        <>
          <View style={styles.cabecera}>
            <AvatarPerfil fotoUrl={v.fotoUrl} nombre={v.nombreUsuario} />
            <View style={styles.info}>
              <Text style={styles.nombre} accessibilityRole="header">
                {v.nombreUsuario}
              </Text>
              {v.ciudad ? (
                <Text style={styles.textoSecundario}>📍 {v.ciudad}</Text>
              ) : null}
              {textoMiembroDesde(v.fechaRegistro) ? (
                <Text style={styles.textoSecundario}>
                  {textoMiembroDesde(v.fechaRegistro)}
                </Text>
              ) : null}
            </View>
            <View style={styles.calificacion}>
              <Text style={styles.etiqueta}>Calificación</Text>
              {v.calificacion !== null ? (
                <>
                  <Text style={styles.numero}>{v.calificacion.toFixed(1)}</Text>
                  <EstrellasRating valor={v.calificacion} tamano={13} />
                </>
              ) : (
                <Text style={styles.etiqueta}>Sin calificaciones</Text>
              )}
            </View>
          </View>

          {v.descripcion ? (
            <View style={styles.panel}>
              <Text style={styles.tituloSeccion}>Descripción</Text>
              <Text style={styles.descripcion}>{v.descripcion}</Text>
            </View>
          ) : null}

          <ReputacionPerfil
            vendedor={v.calificacion}
            comprador={v.calificacionComprador}
            ventas={v.ventasCompletadas}
          />

          <View style={styles.panel}>
            <Text style={styles.tituloSeccion}>
              Anuncios activos ({v.anuncios.length})
            </Text>
            <GrillaAnuncios
              anuncios={v.anuncios}
              onAbrir={onAbrirAnuncio}
              vacio="No hay anuncios activos disponibles."
            />
          </View>

          <View style={styles.panel}>
            <Text style={styles.tituloSeccion}>Puntuación y comentarios</Text>
            <ListaResenas usuarioId={v.id} />
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenedor: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  botonVolver: {
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  textoVolver: {
    fontFamily: fonts.semibold,
    fontSize: fontSizes.small,
    color: colors.primary,
  },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.md,
    gap: spacing.md,
  },
  info: { flex: 1, gap: 2 },
  nombre: {
    fontFamily: fonts.h1,
    fontSize: fontSizes.body,
    color: colors.text,
  },
  textoSecundario: {
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.textSecondary,
  },
  calificacion: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    alignItems: "center",
  },
  etiqueta: {
    fontFamily: fonts.label,
    fontSize: 10,
    color: colors.textSecondary,
  },
  numero: {
    fontFamily: fonts.h1,
    fontSize: fontSizes.h2,
    color: colors.success,
  },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    gap: spacing.md,
  },
  tituloSeccion: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.body,
    color: colors.text,
  },
  descripcion: {
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
    lineHeight: 19,
    color: colors.text,
  },
});
