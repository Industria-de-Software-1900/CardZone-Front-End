import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { InsigniaVerificado } from "../../../../components/InsigniaVerificado";
import type { VerificacionArticulo } from "../../../../core/verificacion/estadoVerificacion";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";

interface Props {
  verificacion: VerificacionArticulo | null;
  puedeSolicitar: boolean;
  enCurso: boolean;
  error?: string;
  onSolicitar: () => void;
}

/** Estado de la verificación del anuncio y botón para pedirla (HU-04.2). */
export function VerificacionArticuloPie({
  verificacion,
  puedeSolicitar,
  enCurso,
  error,
  onSolicitar,
}: Props) {
  const estado = verificacion?.estado;
  return (
    <View style={styles.contenedor}>
      {estado === "Verificada" ? <InsigniaVerificado /> : null}
      {estado === "Pendiente" ? (
        <Text style={[styles.estado, styles.pendiente]}>
          ⏳ Verificación pendiente
        </Text>
      ) : null}
      {estado === "Rechazada" ? (
        <View style={styles.rechazo}>
          <Text style={[styles.estado, styles.rechazada]}>
            ✕ Verificación rechazada
          </Text>
          {verificacion?.motivo ? (
            <Text style={styles.motivo}>Motivo: {verificacion.motivo}</Text>
          ) : null}
        </View>
      ) : null}
      {puedeSolicitar ? (
        <Pressable
          onPress={onSolicitar}
          disabled={enCurso}
          accessibilityRole="button"
          accessibilityState={{ disabled: enCurso, busy: enCurso }}
          style={[styles.boton, enCurso && styles.inactivo]}
        >
          {enCurso ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <Text style={styles.botonTexto}>
              {estado === "Rechazada"
                ? "Solicitar de nuevo"
                : "Solicitar verificación"}
            </Text>
          )}
        </Pressable>
      ) : null}
      <ErrorMessage message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  estado: { fontFamily: fonts.label, fontSize: fontSizes.label },
  pendiente: { color: colors.condition },
  rechazada: { color: colors.error },
  rechazo: { gap: spacing.xs },
  motivo: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  boton: {
    alignSelf: "flex-start",
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  inactivo: { opacity: 0.6 },
  botonTexto: { color: colors.primary, fontFamily: fonts.button },
});
