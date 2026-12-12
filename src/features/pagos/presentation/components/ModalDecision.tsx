import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import { LONGITUD_MAXIMA_MOTIVO } from "../../domain/entities/PagoPedido";

export type Decision = "confirmar" | "rechazar";

const TEXTOS: Record<
  Decision,
  { titulo: string; mensaje: string; boton: string }
> = {
  confirmar: {
    titulo: "¿Confirmar el pago?",
    mensaje:
      "Confirma solo si el dinero ya está en tu cuenta. Después deberás enviar el pedido.",
    boton: "Confirmar pago",
  },
  rechazar: {
    titulo: "¿Rechazar el comprobante?",
    mensaje: "El comprador podrá subir uno nuevo.",
    boton: "Rechazar",
  },
};

/** Confirmación de la decisión del vendedor; al rechazar pide un motivo opcional. */
export function ModalDecision({
  decision,
  enviando,
  onAceptar,
  onCancelar,
}: {
  decision: Decision | null;
  enviando: boolean;
  onAceptar: (motivo: string) => void;
  onCancelar: () => void;
}) {
  const [motivo, setMotivo] = useState("");
  const textos = decision ? TEXTOS[decision] : null;
  const cancelar = () => {
    setMotivo("");
    onCancelar();
  };

  return (
    <Modal
      visible={decision !== null}
      transparent
      animationType="fade"
      onRequestClose={cancelar}
    >
      <View style={styles.fondo}>
        <View style={styles.tarjeta} accessibilityViewIsModal>
          <Text style={styles.titulo}>{textos?.titulo}</Text>
          <Text style={styles.mensaje}>{textos?.mensaje}</Text>
          {decision === "rechazar" ? (
            <TextInput
              value={motivo}
              onChangeText={setMotivo}
              placeholder="Motivo (opcional): monto incorrecto, imagen ilegible…"
              placeholderTextColor={colors.placeholder}
              style={styles.input}
              multiline
              maxLength={LONGITUD_MAXIMA_MOTIVO}
              accessibilityLabel="Motivo del rechazo"
            />
          ) : null}
          <View style={styles.botones}>
            <Pressable
              onPress={cancelar}
              disabled={enviando}
              accessibilityRole="button"
              style={[styles.boton, styles.secundario]}
            >
              <Text style={styles.textoSecundario}>Cancelar</Text>
            </Pressable>
            <Pressable
              onPress={() => onAceptar(motivo)}
              disabled={enviando}
              accessibilityRole="button"
              accessibilityState={{ busy: enviando }}
              style={[
                styles.boton,
                decision === "rechazar" ? styles.peligro : styles.primario,
              ]}
            >
              {enviando ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <Text style={styles.textoPrimario}>{textos?.boton}</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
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
  tarjeta: {
    width: "100%",
    maxWidth: 420,
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  titulo: { color: colors.text, fontFamily: fonts.h2, fontSize: fontSizes.h2 },
  mensaje: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  input: {
    minHeight: 80,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
    color: colors.text,
    fontFamily: fonts.body,
    textAlignVertical: "top",
  },
  botones: {
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "flex-end",
  },
  boton: {
    minHeight: MIN_TOUCH,
    minWidth: 120,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  secundario: { borderWidth: 1, borderColor: colors.border },
  primario: { backgroundColor: colors.success },
  peligro: { backgroundColor: colors.error },
  textoSecundario: { color: colors.text, fontFamily: fonts.button },
  textoPrimario: { color: colors.onPrimary, fontFamily: fonts.button },
});
