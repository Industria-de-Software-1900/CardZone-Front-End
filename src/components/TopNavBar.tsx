import React from "react";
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

interface Props {
  onLogin?: () => void;
  onExplorar?: () => void;
  onSearch?: (query: string) => void;
}

/**
 * Barra superior de navegación responsiva.
 * En móviles aplica padding superior seguro (useSafeAreaInsets) para que la barra de notificaciones
 * de Android/iOS no tape los elementos, y adapta los tamaños para caber en una sola fila.
 */
export function TopNavBar({ onLogin, onExplorar, onSearch }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const esMovil = width < 520;

  // En Android el inset a veces es 0 si la barra es translúcida, aseguramos un mínimo de 24 en ese caso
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
        <View
          style={[styles.barraBusqueda, esMovil && styles.barraBusquedaMovil]}
        >
          <TextInput
            placeholder="Buscar.. charizard..."
            placeholderTextColor={colors.textSecondary}
            style={[styles.inputBusqueda, esMovil && styles.inputBusquedaMovil]}
            onChangeText={onSearch}
          />
          <Text
            style={[styles.iconoBusqueda, esMovil && styles.iconoBusquedaMovil]}
          >
            🔍
          </Text>
        </View>

        {/* Enlaces de navegación: Explorar y Login */}
        <View style={[styles.enlaces, esMovil && styles.enlacesMovil]}>
          <Pressable
            onPress={onExplorar}
            accessibilityRole="button"
            hitSlop={6}
          >
            <Text
              style={[styles.enlaceTexto, esMovil && styles.enlaceTextoMovil]}
            >
              Explorar
            </Text>
          </Pressable>
          <Pressable onPress={onLogin} accessibilityRole="button" hitSlop={6}>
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
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  iconoBusqueda: {
    fontSize: 13,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  iconoBusquedaMovil: {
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
