import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, fontSizes, radius, spacing } from "../theme/tokens";

/** Mismo límite que valida el backend para el texto de búsqueda. */
const MAX_TEXTO_BUSQUEDA = 100;

interface Props {
  onLogin?: () => void;
  onExplorar?: () => void;
  onPerfil?: () => void;
  onVender?: () => void;
  /** Texto con el que arranca la barra (ej. la búsqueda actual). */
  valorInicialBusqueda?: string;
  /** Se llama en cada cambio del texto; quien lo usa decide cuánto esperar (debounce). */
  onCambiarBusqueda?: (texto: string) => void;
  /** Se llama al pulsar Enter, con el texto de la barra. */
  onBuscar?: (texto: string) => void;
  /** Oculta la barra de búsqueda (p. ej. en el buscador, que tiene la suya). */
  mostrarBusqueda?: boolean;
  estaAutenticado?: boolean;
  /** Abre los avisos; si no se pasa, no se muestra «Avisos». */
  onNotificaciones?: () => void;
  /** Avisos sin leer (null = no se sabe); se escribe en texto, no solo con color. */
  noLeidas?: number | null;
}

/**
 * Barra superior de navegación responsiva.
 * - Si el usuario no está autenticado: muestra "Explorar" y "Login" (Figma Login).
 * - Si está autenticado: muestra "Mi Perfil" y "Vender" (Figma Explorar).
 * - Aplica padding superior seguro en móviles para no chocar con la barra de notificaciones.
 */
export function TopNavBar({
  onLogin,
  onExplorar,
  onPerfil,
  onVender,
  valorInicialBusqueda = "",
  onCambiarBusqueda,
  onBuscar,
  mostrarBusqueda = true,
  estaAutenticado = false,
  onNotificaciones,
  noLeidas = null,
}: Props) {
  const insets = useSafeAreaInsets();
  const [textoBusqueda, setTextoBusqueda] = useState(valorInicialBusqueda);
  const { width } = useWindowDimensions();
  const esMovil = width < 520;

  const topSeguro = Math.max(insets.top, Platform.OS === "android" ? 24 : 0);
  const paddingTop =
    topSeguro + (Platform.OS === "web" ? spacing.sm : spacing.xs);

  return (
    <View style={[styles.contenedor, { paddingTop }]}>
      <View style={styles.fila}>
        {/* Logotipo CARDZONE */}
        <Pressable
          accessibilityRole="header"
          style={styles.logoContenedor}
          onPress={onExplorar}
        >
          <Text style={[styles.logoCard, esMovil && styles.logoCardMovil]}>
            CARD<Text style={styles.logoZone}>ZONE</Text>
          </Text>
        </Pressable>

        {/* Barra de búsqueda pill centrada */}
        {mostrarBusqueda ? (
          <View
            style={[styles.barraBusqueda, esMovil && styles.barraBusquedaMovil]}
          >
            <TextInput
              placeholder="Buscar.. charizard..."
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.inputBusqueda,
                esMovil && styles.inputBusquedaMovil,
              ]}
              value={textoBusqueda}
              maxLength={MAX_TEXTO_BUSQUEDA}
              returnKeyType="search"
              accessibilityLabel="Buscar cartas o juegos"
              onChangeText={(texto) => {
                setTextoBusqueda(texto);
                onCambiarBusqueda?.(texto);
              }}
              onSubmitEditing={() => onBuscar?.(textoBusqueda)}
            />
          </View>
        ) : (
          <View style={styles.espaciador} />
        )}

        {/* Enlaces de navegación */}
        <View style={[styles.enlaces, esMovil && styles.enlacesMovil]}>
          {estaAutenticado ? (
            <>
              {onNotificaciones ? (
                <Pressable
                  onPress={onNotificaciones}
                  accessibilityRole="button"
                  accessibilityLabel={
                    noLeidas ? `Avisos, ${noLeidas} sin leer` : "Avisos"
                  }
                  hitSlop={6}
                >
                  <Text
                    style={[
                      styles.enlaceTexto,
                      esMovil && styles.enlaceTextoMovil,
                    ]}
                  >
                    {noLeidas ? `Avisos (${noLeidas})` : "Avisos"}
                  </Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={onPerfil}
                accessibilityRole="button"
                hitSlop={6}
              >
                <Text
                  style={[
                    styles.enlaceTexto,
                    esMovil && styles.enlaceTextoMovil,
                  ]}
                >
                  Mi Perfil
                </Text>
              </Pressable>
              <Pressable
                onPress={onVender}
                accessibilityRole="button"
                hitSlop={6}
              >
                <Text
                  style={[
                    styles.enlaceTexto,
                    styles.enlaceLogin,
                    esMovil && styles.enlaceTextoMovil,
                  ]}
                >
                  Vender
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              <Pressable
                onPress={onExplorar}
                accessibilityRole="button"
                hitSlop={6}
              >
                <Text
                  style={[
                    styles.enlaceTexto,
                    esMovil && styles.enlaceTextoMovil,
                  ]}
                >
                  Explorar
                </Text>
              </Pressable>
              <Pressable
                onPress={onLogin}
                accessibilityRole="button"
                hitSlop={6}
              >
                <Text
                  style={[
                    styles.enlaceTexto,
                    styles.enlaceLogin,
                    esMovil && styles.enlaceTextoMovil,
                  ]}
                >
                  Login
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  espaciador: {
    flex: 1,
  },
  contenedor: {
    width: "100%",
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    maxWidth: 1200,
    alignSelf: "center",
    gap: spacing.sm,
  },
  logoContenedor: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoCard: {
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
    color: colors.text,
    letterSpacing: 0.5,
  },
  logoCardMovil: {
    fontSize: 16,
  },
  logoZone: {
    color: colors.primary,
  },
  barraBusqueda: {
    flex: 1,
    maxWidth: 380,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    height: 40,
  },
  barraBusquedaMovil: {
    height: 34,
    paddingHorizontal: spacing.sm,
  },
  inputBusqueda: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
    paddingVertical: 0,
    ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}),
  },
  inputBusquedaMovil: {
    fontSize: 11,
  },
  enlaces: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  enlacesMovil: {
    gap: spacing.sm,
  },
  enlaceTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  enlaceTextoMovil: {
    fontSize: 12,
  },
  enlaceLogin: {
    color: colors.text,
    fontFamily: fonts.semibold,
  },
});
