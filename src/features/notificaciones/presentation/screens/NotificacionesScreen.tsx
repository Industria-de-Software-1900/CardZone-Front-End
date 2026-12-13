import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { VerMas } from "../../../../components/VerMas";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import type { Notificacion } from "../../domain/entities/Notificacion";
import { destinoDeEnlace } from "../../domain/services/destinoDeEnlace";
import { ContenidoNotificaciones } from "../components/ContenidoNotificaciones";
import { useDependenciasNotificaciones } from "../DependenciasNotificaciones";
import { useNotificaciones } from "../hooks/useNotificaciones";

type Props = NativeStackScreenProps<AuthStackParamList, "Notificaciones">;

/** Notificaciones: avisos de la cuenta. Al tocar uno se marca leído y se abre su destino. */
export function NotificacionesScreen({ navigation }: Props) {
  const casos = useDependenciasNotificaciones();
  const vm = useNotificaciones(casos);

  useEffect(() => {
    if (vm.sesionExpirada) navigation.replace("Login");
  }, [vm.sesionExpirada, navigation]);

  const abrir = (n: Notificacion) => {
    void vm.marcarLeida(n);
    const destino = destinoDeEnlace(n.enlace);
    if (destino) navigation.navigate(destino.pantalla, { id: destino.id });
  };

  return (
    <MarcoPrincipal pestana="perfil">
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.columna}>
          <View style={styles.cabecera}>
            <Text style={styles.titulo} accessibilityRole="header">
              Notificaciones
            </Text>
            <Pressable
              onPress={() => navigation.navigate("PreferenciasNotificacion")}
              accessibilityRole="button"
              accessibilityLabel="Preferencias de avisos"
              style={styles.enlace}
            >
              <Text style={styles.enlaceTexto}>Preferencias</Text>
            </Pressable>
          </View>
          {vm.hayNoLeidas ? (
            <Pressable
              onPress={() => void vm.leerTodas()}
              disabled={vm.leyendoTodas}
              accessibilityRole="button"
              accessibilityLabel="Marcar todas como leídas"
              accessibilityState={{
                disabled: vm.leyendoTodas,
                busy: vm.leyendoTodas,
              }}
              style={[styles.boton, vm.leyendoTodas && styles.inactivo]}
            >
              <Text style={styles.botonTexto}>
                {vm.leyendoTodas ? "Marcando…" : "Marcar todas como leídas"}
              </Text>
            </Pressable>
          ) : null}
          <ErrorMessage message={vm.errorAccion} />
          <ContenidoNotificaciones
            items={vm.items}
            cargando={vm.cargando}
            error={vm.error}
            onAbrir={abrir}
            onReintentar={vm.recargar}
          />
          {!vm.cargando && !vm.error && vm.hayMas ? (
            <VerMas
              cargando={vm.cargandoMas}
              error={vm.errorMas}
              onPress={vm.cargarMas}
            />
          ) : null}
        </View>
      </ScrollView>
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
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  enlace: { minHeight: MIN_TOUCH, justifyContent: "center" },
  enlaceTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  boton: {
    minHeight: MIN_TOUCH,
    alignSelf: "flex-start",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inactivo: { opacity: 0.5 },
  botonTexto: {
    color: colors.text,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
