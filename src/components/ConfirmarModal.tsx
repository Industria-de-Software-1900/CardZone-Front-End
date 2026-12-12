import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../theme/tokens";

interface Props {
  visible: boolean;
  titulo: string;
  mensaje: string;
  textoConfirmar: string;
  textoCancelar?: string;
  onConfirmar: () => void;
  onCancelar: () => void;
  /** `peligro` (rojo, por defecto) para acciones destructivas; `exito` (verde) para confirmar. */
  tono?: "peligro" | "exito";
}

/** Confirmación de una acción: Cancelar y la acción en rojo (o en verde con `tono="exito"`). */
export function ConfirmarModal({
  visible,
  titulo,
  mensaje,
  textoConfirmar,
  textoCancelar = "Cancelar",
  onConfirmar,
  onCancelar,
  tono = "peligro",
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancelar}
    >
      <Pressable
        style={styles.fondo}
        onPress={onCancelar}
        accessibilityLabel="Cerrar confirmación"
      >
        <Pressable
          style={styles.contenido}
          onPress={(e) => e.stopPropagation()}
          accessibilityViewIsModal
        >
          <Text style={styles.titulo} accessibilityRole="header">
            {titulo}
          </Text>
          <Text style={styles.mensaje}>{mensaje}</Text>
          <View style={styles.acciones}>
            <Pressable
              onPress={onCancelar}
              accessibilityRole="button"
              accessibilityLabel={textoCancelar}
              style={[styles.boton, styles.cancelar]}
            >
              <Text style={styles.textoCancelar}>{textoCancelar}</Text>
            </Pressable>
            <Pressable
              onPress={onConfirmar}
              accessibilityRole="button"
              accessibilityLabel={textoConfirmar}
              style={[
                styles.boton,
                tono === "exito" ? styles.confirmarExito : styles.confirmar,
              ]}
            >
              <Text style={styles.textoConfirmar}>{textoConfirmar}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  contenido: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.md,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  mensaje: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  acciones: { flexDirection: "row", gap: spacing.md, marginTop: spacing.sm },
  boton: {
    flex: 1,
    minHeight: MIN_TOUCH,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  cancelar: { borderWidth: 1, borderColor: colors.border },
  confirmar: { backgroundColor: colors.error },
  confirmarExito: { backgroundColor: colors.success },
  textoCancelar: {
    color: colors.text,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  textoConfirmar: {
    color: colors.onPrimary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
