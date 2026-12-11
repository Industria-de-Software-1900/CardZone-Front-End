import React, { useEffect, useState } from "react";
import {
  Animated,
  StyleSheet,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { colors, radius, spacing } from "../theme/tokens";

/** Bloque gris con pulso para estados de carga. */
export function Esqueleto({
  ancho = "100%",
  alto,
  estilo,
}: {
  ancho?: DimensionValue;
  alto?: DimensionValue;
  estilo?: StyleProp<ViewStyle>;
}) {
  const [opacidad] = useState(() => new Animated.Value(0.5));

  useEffect(() => {
    const animacion = Animated.loop(
      Animated.sequence([
        Animated.timing(opacidad, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacidad, {
          toValue: 0.5,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    animacion.start();
    return () => animacion.stop();
  }, [opacidad]);

  return (
    <Animated.View
      style={[
        styles.bloque,
        { width: ancho, height: alto, opacity: opacidad },
        estilo,
      ]}
    />
  );
}

/** Esqueleto con la forma de TarjetaPublicacion. */
export function EsqueletoTarjeta({ ancho }: { ancho?: number }) {
  return (
    <View
      style={[styles.tarjeta, ancho ? { width: ancho } : styles.flexible]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Esqueleto estilo={styles.portada} />
      <Esqueleto alto={12} ancho="85%" />
      <Esqueleto alto={16} ancho="50%" />
    </View>
  );
}

const styles = StyleSheet.create({
  bloque: { backgroundColor: colors.border, borderRadius: radius.sm },
  tarjeta: {
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  flexible: { flex: 1 },
  portada: { aspectRatio: 3 / 4, height: undefined },
});
