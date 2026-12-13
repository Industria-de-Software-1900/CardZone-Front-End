import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import type { Mensaje } from "../../domain/entities/Mensaje";
import { AVISO_RIESGO } from "../../domain/services/riesgoYBloqueo";
import { formatearHora } from "../../domain/services/conversacion";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  sizes,
  spacing,
} from "../../../../theme/tokens";

/** Burbuja del chat: propias a la derecha (azul), del otro a la izquierda. */
export function BurbujaMensaje({
  mensaje,
  nombreInterlocutor,
}: {
  mensaje: Mensaje;
  /** Quién escribió los mensajes que no son propios (para lectores de pantalla). */
  nombreInterlocutor: string;
}) {
  const hora = formatearHora(new Date(mensaje.enviadoEn));
  return (
    <View style={styles.contenedor}>
      <View
        style={[styles.fila, mensaje.esMio ? styles.filaMia : styles.filaOtro]}
      >
        <View
          style={[styles.burbuja, mensaje.esMio ? styles.mia : styles.otro]}
          accessibilityLabel={`${mensaje.esMio ? "Usted" : nombreInterlocutor}: ${
            mensaje.texto ?? "foto"
          }, ${hora}`}
        >
          {mensaje.fotoUrl ? (
            <Image
              source={{ uri: mensaje.fotoUrl }}
              style={styles.foto}
              resizeMode="cover"
              accessibilityIgnoresInvertColors
            />
          ) : null}
          {mensaje.texto ? (
            <Text style={styles.texto}>{mensaje.texto}</Text>
          ) : null}
          <Text style={styles.hora}>{hora}</Text>
        </View>
      </View>
      {mensaje.marcadoRiesgo ? (
        <View
          style={[
            styles.fila,
            mensaje.esMio ? styles.filaMia : styles.filaOtro,
          ]}
        >
          <Text
            style={styles.riesgo}
            accessibilityRole="alert"
            accessibilityLabel={AVISO_RIESGO}
          >
            ⚠️ {AVISO_RIESGO}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: spacing.xs },
  riesgo: {
    maxWidth: "80%",
    color: colors.condition,
    fontFamily: fonts.label,
    fontSize: fontSizes.bodySmall,
  },
  fila: { flexDirection: "row" },
  filaMia: { justifyContent: "flex-end" },
  filaOtro: { justifyContent: "flex-start" },
  burbuja: {
    maxWidth: "80%",
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  mia: { backgroundColor: colors.primary },
  otro: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
  },
  foto: {
    width: sizes.fotoMensaje,
    height: sizes.fotoMensaje,
    borderRadius: radius.md,
  },
  texto: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  hora: {
    alignSelf: "flex-end",
    color: colors.text,
    opacity: 0.7,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
  },
});
