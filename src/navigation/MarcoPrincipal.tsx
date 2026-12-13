import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { ReactNode, useCallback } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  BarraNavegacionInferior,
  type PestanaPrincipal,
} from "../components/BarraNavegacionInferior";
import { TopNavBar } from "../components/TopNavBar";
import { useAuthState } from "../core/auth/AuthStateContext";
import { useContadorNoLeidas } from "../features/notificaciones/presentation/hooks/useContadorNoLeidas";
import { useDependenciasNotificacionesOpcional } from "../features/notificaciones/presentation/DependenciasNotificaciones";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../theme/tokens";
import type { AuthStackParamList } from "./types";

export const ES_WEB = Platform.OS === "web";

type Navegacion = NativeStackNavigationProp<AuthStackParamList>;

/** Navegación entre secciones principales; Vender y Perfil piden sesión. */
export function useIrAPestana() {
  const navigation = useNavigation<Navegacion>();
  const { estaAutenticado } = useAuthState();
  return useCallback(
    (pestana: PestanaPrincipal) => {
      switch (pestana) {
        case "inicio":
          return navigation.navigate("Explorar");
        case "buscar":
          return navigation.navigate("Busqueda", {});
        case "vender":
          return navigation.navigate(
            estaAutenticado ? "PublicarPaso1" : "Login",
          );
        case "perfil":
          return navigation.navigate(estaAutenticado ? "Perfil" : "Login");
      }
    },
    [navigation, estaAutenticado],
  );
}

interface Props {
  /** Pestaña activa; sin ella no se muestra la barra inferior (p. ej. en el detalle). */
  pestana?: PestanaPrincipal;
  /** En web, Mi Perfil abre este manejador (Explorar muestra un modal). */
  onPerfilWeb?: () => void;
  children: ReactNode;
}

/**
 * Marco de las pantallas de compra (Figma Explorar / Buscador / Detalle):
 * - Web: encabezado TopNavBar.
 * - Móvil: encabezado compacto con buscador (solo en Inicio) y barra inferior.
 */
export function MarcoPrincipal({ pestana, onPerfilWeb, children }: Props) {
  const insets = useSafeAreaInsets();
  const { estaAutenticado } = useAuthState();
  const ir = useIrAPestana();
  const navigation = useNavigation<Navegacion>();
  const hayAvisos = useDependenciasNotificacionesOpcional() !== null;
  const noLeidas = useContadorNoLeidas(estaAutenticado);
  const irAAvisos = () => navigation.navigate("Notificaciones");

  return (
    <View style={styles.pantalla}>
      {ES_WEB ? (
        <TopNavBar
          estaAutenticado={estaAutenticado}
          onLogin={() => ir("perfil")}
          onExplorar={() => ir("inicio")}
          onPerfil={onPerfilWeb ?? (() => ir("perfil"))}
          onVender={() => ir("vender")}
          onBuscar={(q) => navigation.navigate("Busqueda", { q: q.trim() })}
          mostrarBusqueda={pestana !== "buscar"}
          onNotificaciones={
            estaAutenticado && hayAvisos ? irAAvisos : undefined
          }
          noLeidas={noLeidas}
        />
      ) : pestana === "inicio" ? (
        <View
          style={[
            styles.encabezadoMovil,
            { paddingTop: insets.top + spacing.sm },
          ]}
        >
          <View style={styles.filaLogo}>
            <Text style={styles.logo} accessibilityRole="header">
              CARD<Text style={styles.logoZone}>ZONE</Text>
            </Text>
            {estaAutenticado && hayAvisos ? (
              <Pressable
                onPress={irAAvisos}
                accessibilityRole="button"
                accessibilityLabel={
                  noLeidas ? `Avisos, ${noLeidas} sin leer` : "Avisos"
                }
                style={styles.avisos}
              >
                <Text style={styles.avisosTexto}>
                  {noLeidas ? `Avisos (${noLeidas})` : "Avisos"}
                </Text>
              </Pressable>
            ) : null}
          </View>
          <Pressable
            onPress={() => ir("buscar")}
            accessibilityRole="search"
            accessibilityLabel="Abrir buscador"
            style={styles.buscador}
          >
            <Text style={styles.buscadorTexto} numberOfLines={1}>
              Buscar Charizard, PS5, Zelda...
            </Text>
          </Pressable>
        </View>
      ) : (
        <View style={{ height: insets.top }} />
      )}

      <View style={styles.contenido}>{children}</View>

      {!ES_WEB && pestana ? (
        <BarraNavegacionInferior activa={pestana} onSeleccionar={ir} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenido: { flex: 1 },
  encabezadoMovil: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filaLogo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  avisos: { minHeight: MIN_TOUCH, justifyContent: "center" },
  avisosTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  logo: { color: colors.text, fontFamily: fonts.h2, fontSize: fontSizes.h2 },
  logoZone: { color: colors.primary },
  buscador: {
    height: 42,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buscadorTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
});
