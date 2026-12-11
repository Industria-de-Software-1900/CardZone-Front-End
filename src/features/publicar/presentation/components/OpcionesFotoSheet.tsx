import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import type { OrigenFoto } from "../hooks/usePublicarPaso2";

interface Props {
  visible: boolean;
  titulo: string;
  onElegir: (origen: OrigenFoto) => void;
  onCerrar: () => void;
  /** iOS: se llama cuando el Modal terminó de cerrarse (seguro para abrir la cámara). */
  onCerrado?: () => void;
}

/** Hoja inferior para elegir de dónde sale la foto (solo móvil). */
export function OpcionesFotoSheet({
  visible,
  titulo,
  onElegir,
  onCerrar,
  onCerrado,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onCerrar}
      onDismiss={onCerrado}
      statusBarTranslucent
    >
      <Pressable
        style={styles.fondo}
        onPress={onCerrar}
        accessibilityRole="button"
        accessibilityLabel="Cerrar opciones de foto"
      />
      <View
        style={[
          styles.hoja,
          { paddingBottom: Math.max(insets.bottom, spacing.lg) },
        ]}
      >
        <Text style={styles.titulo} accessibilityRole="header">
          {titulo}
        </Text>
        <Opcion texto="Tomar foto" onPress={() => onElegir("camara")} />
        <Opcion
          texto="Elegir de la galería"
          onPress={() => onElegir("galeria")}
        />
        <Opcion texto="Cancelar" onPress={onCerrar} secundaria />
      </View>
    </Modal>
  );
}

function Opcion({
  texto,
  onPress,
  secundaria = false,
}: {
  texto: string;
  onPress: () => void;
  secundaria?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.opcion, pressed && styles.presionada]}
    >
      <Text style={[styles.opcionTexto, secundaria && styles.secundaria]}>
        {texto}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  hoja: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    gap: spacing.xs,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
    marginBottom: spacing.sm,
  },
  opcion: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  presionada: {
    opacity: 0.7,
  },
  opcionTexto: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  secundaria: {
    color: colors.textSecondary,
  },
});
