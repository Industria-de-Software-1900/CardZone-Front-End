import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { EstadoPlan } from "../../domain/entities/EstadoPlan";
import {
  limiteTotal,
  textoLimite,
  textoRestantes,
  tieneLimite,
  tituloLimiteAlcanzado,
} from "../../domain/services/limitePlan";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";

interface Props {
  /** Cupo actual; `null` si aún no se conoce (solo aplica a la variante `limite`). */
  estado: EstadoPlan | null;
  /**
   * `info`: «Hasta N publicaciones activas» y cuántas quedan.
   * `limite`: aviso de límite alcanzado, con botón «Ahora no».
   */
  variante: "info" | "limite";
  /** Obligatorio en la variante `limite`. */
  onAhoraNo?: () => void;
}

/**
 * Aviso reutilizable del plan Gratis (Publicar y Mis publicaciones).
 * El botón «Hazte Pro» no existe hasta la fase 2.
 */
export function AvisoPlan({ estado, variante, onAhoraNo }: Props) {
  const total = limiteTotal(estado);

  if (variante === "limite") {
    return (
      <View style={styles.tarjeta} accessibilityRole="alert">
        <Text style={styles.titulo} accessibilityRole="header">
          {tituloLimiteAlcanzado(total)}
        </Text>
        <Text style={styles.texto}>
          Para publicar un anuncio nuevo, pause o elimine uno de los que tiene
          activos.
        </Text>
        <Pressable
          onPress={onAhoraNo}
          accessibilityRole="button"
          accessibilityLabel="Ahora no"
          style={({ pressed }) => [styles.boton, pressed && styles.presionado]}
        >
          <Text style={styles.botonTexto}>Ahora no</Text>
        </Pressable>
      </View>
    );
  }

  if (!estado || !tieneLimite(estado)) return null;

  return (
    <View style={styles.tarjeta} accessibilityRole="summary">
      <Text style={styles.titulo}>{textoLimite(total)}</Text>
      <Text style={styles.texto}>{textoRestantes(estado.restantes ?? 0)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  texto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  boton: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    alignItems: "center",
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: radius.md,
    marginTop: spacing.sm,
  },
  presionado: { opacity: 0.7 },
  botonTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
