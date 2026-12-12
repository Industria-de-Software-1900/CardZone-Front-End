import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ConfirmarModal } from "../../../../components/ConfirmarModal";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  spacing,
} from "../../../../theme/tokens";
import { AvisoPlan } from "../../../plan/presentation/components/AvisoPlan";
import { useDependenciasPlan } from "../../../plan/presentation/DependenciasPlan";
import { useEstadoPlan } from "../../../plan/presentation/hooks/useEstadoPlan";
import { ContenidoMisPublicaciones } from "../components/ContenidoMisPublicaciones";
import { FiltroEstadoChips } from "../components/FiltroEstadoChips";
import { useDependenciasMisPublicaciones } from "../DependenciasMisPublicaciones";
import { useMisPublicaciones } from "../hooks/useMisPublicaciones";
import { puedeSolicitarVerificacion } from "../../../verificacion/domain/entities/SolicitudVerificacion";
import { VerificacionArticuloPie } from "../../../verificacion/presentation/components/VerificacionArticuloPie";
import { useDependenciasVerificacion } from "../../../verificacion/presentation/DependenciasVerificacion";
import { useSolicitarVerificacion } from "../../../verificacion/presentation/hooks/useSolicitarVerificacion";

type Props = NativeStackScreenProps<AuthStackParamList, "MisPublicaciones">;

/** Mis publicaciones: lista, filtro por estado y acciones sobre cada anuncio. */
export function MisPublicacionesScreen({ navigation }: Props) {
  const casos = useDependenciasMisPublicaciones();
  const vm = useMisPublicaciones(casos);
  const { obtenerEstadoPlan } = useDependenciasPlan();
  const { datos: plan } = useEstadoPlan(obtenerEstadoPlan);

  const verificacion = useSolicitarVerificacion(
    useDependenciasVerificacion().solicitar,
  );

  useEffect(() => {
    if (vm.sesionExpirada || verificacion.sesionExpirada) {
      navigation.replace("Login");
    }
  }, [vm.sesionExpirada, verificacion.sesionExpirada, navigation]);

  return (
    <MarcoPrincipal pestana="perfil">
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.columna}>
          <Text style={styles.titulo} accessibilityRole="header">
            Mis publicaciones
          </Text>

          {plan ? <AvisoPlan estado={plan} variante="info" /> : null}

          <FiltroEstadoChips filtro={vm.filtro} onCambiar={vm.cambiarFiltro} />

          <ContenidoMisPublicaciones
            filtro={vm.filtro}
            items={vm.items}
            cargando={vm.cargando}
            error={vm.error}
            enCurso={vm.enCurso}
            errores={vm.errores}
            onAbrir={(id) => navigation.navigate("DetallePublicacion", { id })}
            onEditar={(id) => navigation.navigate("EditarPublicacion", { id })}
            onPausar={vm.pausar}
            onReactivar={vm.reactivar}
            onEliminar={vm.pedirEliminar}
            onPublicar={() => navigation.navigate("PublicarPaso1")}
            onReintentar={vm.recargar}
            pieDe={(p) => {
              const v = verificacion.estadoDe(p.id, p.verificacion);
              return (
                <VerificacionArticuloPie
                  verificacion={v.verificacion}
                  puedeSolicitar={puedeSolicitarVerificacion(
                    p.estado,
                    v.verificacion,
                  )}
                  enCurso={v.enCurso}
                  error={v.error}
                  onSolicitar={() => void verificacion.solicitar(p.id)}
                />
              );
            }}
          />

          {!vm.cargando && !vm.error && vm.hayMas ? (
            <View style={styles.mas}>
              <ErrorMessage
                message={
                  vm.errorMas
                    ? "No se pudieron cargar más anuncios. Intente de nuevo."
                    : undefined
                }
              />
              <Pressable
                onPress={vm.cargarMas}
                disabled={vm.cargandoMas}
                accessibilityRole="button"
                accessibilityLabel={
                  vm.cargandoMas ? "Cargando más anuncios" : "Ver más anuncios"
                }
                accessibilityState={{
                  disabled: vm.cargandoMas,
                  busy: vm.cargandoMas,
                }}
                style={[styles.botonMas, vm.cargandoMas && styles.inactivo]}
              >
                <Text style={styles.botonMasTexto}>
                  {vm.cargandoMas ? "Cargando…" : "Ver más"}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <ConfirmarModal
        visible={vm.porEliminar !== null}
        titulo="Eliminar anuncio"
        mensaje={`¿Desea eliminar «${vm.porEliminar?.titulo ?? ""}»? Esta acción no se puede deshacer.`}
        textoConfirmar="Eliminar"
        onConfirmar={vm.confirmarEliminar}
        onCancelar={vm.cancelarEliminar}
      />
    </MarcoPrincipal>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: spacing.lg, paddingBottom: spacing.xxl },
  columna: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  mas: { gap: spacing.sm, alignItems: "center" },
  botonMas: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  inactivo: { opacity: 0.5 },
  botonMasTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
