import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fontSizes, fonts, radius, spacing } from "../theme/tokens";

interface Props {
  onLogin?: () => void;
  onPerfil?: () => void;
  onExplorar?: () => void;
  onSearch?: (query: string) => void;
  autenticado?: boolean;
}

export function TopNavBar({
  onLogin,
  onPerfil,
  onExplorar,
  onSearch,
  autenticado = false,
}: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const esMovil = width < 520;

  const topSeguro = Math.max(insets.top, Platform.OS === "android" ? 24 : 0);
  const paddingTop =
    topSeguro + (Platform.OS === "web" ? spacing.sm : spacing.xs);

  return (
    <View style={[styles.contenedor, { paddingTop }]}>
      <View style={styles.fila}>
        <Pressable
          onPress={onExplorar}
          accessibilityRole="header"
          style={styles.logoContenedor}
        >
          <Text style={[styles.logoCard, esMovil && styles.logoCardMovil]}>
            CARD<Text style={styles.logoZone}>ZONE</Text>
          </Text>
        </Pressable>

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
          <Pressable
            onPress={autenticado ? onPerfil : onLogin}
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
              {autenticado ? "Perfil" : "Login"}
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
