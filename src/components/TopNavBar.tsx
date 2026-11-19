import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { colors, fonts, fontSizes, radius, spacing } from '../theme/tokens';

interface Props {
  onLogin?: () => void;
  onExplorar?: () => void;
  onSearch?: (query: string) => void;
}

export function TopNavBar({ onLogin, onExplorar, onSearch }: Props) {
  const { width } = useWindowDimensions();
  const esPantallaPequena = width < 600;

  return (
    <View style={styles.contenedor}>
      <View style={styles.fila}>
        {/* Logotipo CARDZONE */}
        <Pressable accessibilityRole="header" style={styles.logoContenedor}>
          <Text style={styles.logoCard}>
            CARD<Text style={styles.logoZone}>ZONE</Text>
          </Text>
        </Pressable>

        {/* Barra de búsqueda estilo pill */}
        {!esPantallaPequena && (
          <View style={styles.barraBusqueda}>
            <TextInput
              placeholder="Buscar.. charizard..."
              placeholderTextColor={colors.textSecondary}
              style={styles.inputBusqueda}
              onChangeText={onSearch}
            />
            <Text style={styles.iconoBusqueda}>🔍</Text>
          </View>
        )}

        {/* Enlaces de navegación */}
        <View style={styles.enlaces}>
          <Pressable onPress={onExplorar} accessibilityRole="button" hitSlop={8}>
            <Text style={styles.enlaceTexto}>Explorar</Text>
          </Pressable>
          <Pressable onPress={onLogin} accessibilityRole="button" hitSlop={8}>
            <Text style={[styles.enlaceTexto, styles.enlaceLogin]}>Login</Text>
          </Pressable>
        </View>
      </View>

      {/* En pantallas móviles, la barra de búsqueda se muestra abajo de la fila del logo */}
      {esPantallaPequena && (
        <View style={[styles.barraBusqueda, styles.barraBusquedaMovil]}>
          <TextInput
            placeholder="Buscar.. charizard..."
            placeholderTextColor={colors.textSecondary}
            style={styles.inputBusqueda}
            onChangeText={onSearch}
          />
          <Text style={styles.iconoBusqueda}>🔍</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    width: '100%',
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
  },
  logoContenedor: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoCard: {
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
    color: colors.text,
    letterSpacing: 0.5,
  },
  logoZone: {
    color: colors.primary,
  },
  barraBusqueda: {
    flex: 1,
    maxWidth: 380,
    marginHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    height: 38,
  },
  barraBusquedaMovil: {
    maxWidth: '100%',
    marginHorizontal: 0,
    marginTop: spacing.sm,
  },
  inputBusqueda: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
    paddingVertical: 0,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}),
  },
  iconoBusqueda: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  enlaces: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  enlaceTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  enlaceLogin: {
    color: colors.text,
    fontFamily: fonts.semibold,
  },
});

