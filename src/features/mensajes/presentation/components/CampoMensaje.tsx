import React, { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { MAX_CARACTERES_MENSAJE } from "../../domain/validation/reglasMensaje";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";

interface Props {
  deshabilitado: boolean;
  puedeTomarFoto: boolean;
  /** Devuelve `true` si el mensaje se envió y el campo debe limpiarse. */
  onEnviar: (texto: string) => Promise<boolean>;
  onFoto: (origen: "camara" | "galeria") => void;
}

/** Campo «Escribe un mensaje...» con botón de foto (cámara o galería) y botón enviar. */
export function CampoMensaje({
  deshabilitado,
  puedeTomarFoto,
  onEnviar,
  onFoto,
}: Props) {
  const [texto, setTexto] = useState("");
  const [opciones, setOpciones] = useState(false);
  const vacio = texto.trim() === "";

  const enviar = async () => {
    if (vacio || deshabilitado) return;
    if (await onEnviar(texto)) setTexto("");
  };

  const elegir = (origen: "camara" | "galeria") => {
    setOpciones(false);
    onFoto(origen);
  };

  return (
    <View style={styles.contenedor}>
      {opciones ? (
        <View style={styles.opciones}>
          {puedeTomarFoto ? (
            <Pressable
              onPress={() => elegir("camara")}
              accessibilityRole="button"
              accessibilityLabel="Tomar una foto"
              style={styles.opcion}
            >
              <Text style={styles.opcionTexto}>Tomar foto</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => elegir("galeria")}
            accessibilityRole="button"
            accessibilityLabel={
              puedeTomarFoto ? "Elegir de la galería" : "Elegir una imagen"
            }
            style={styles.opcion}
          >
            <Text style={styles.opcionTexto}>
              {puedeTomarFoto ? "Galería" : "Elegir imagen"}
            </Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.fila}>
        <Pressable
          onPress={() => setOpciones((v) => !v)}
          disabled={deshabilitado}
          accessibilityRole="button"
          accessibilityLabel="Adjuntar foto"
          accessibilityState={{ disabled: deshabilitado, expanded: opciones }}
          style={[styles.boton, deshabilitado && styles.inactivo]}
        >
          <Text style={styles.icono}>📷</Text>
        </Pressable>

        <TextInput
          value={texto}
          onChangeText={setTexto}
          placeholder="Escribe un mensaje..."
          placeholderTextColor={colors.placeholder}
          accessibilityLabel="Escribe un mensaje"
          maxLength={MAX_CARACTERES_MENSAJE}
          multiline
          onSubmitEditing={enviar}
          style={styles.entrada}
        />

        <Pressable
          onPress={enviar}
          disabled={vacio || deshabilitado}
          accessibilityRole="button"
          accessibilityLabel="Enviar mensaje"
          accessibilityState={{ disabled: vacio || deshabilitado }}
          style={[styles.enviar, (vacio || deshabilitado) && styles.inactivo]}
        >
          <Text style={styles.enviarTexto}>Enviar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: spacing.sm },
  opciones: { flexDirection: "row", gap: spacing.sm },
  opcion: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderColor: colors.primary,
    borderWidth: 1,
  },
  opcionTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  fila: { flexDirection: "row", alignItems: "flex-end", gap: spacing.sm },
  boton: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    alignItems: "center",
    justifyContent: "center",
  },
  icono: { fontSize: fontSizes.icon },
  entrada: {
    flex: 1,
    minHeight: MIN_TOUCH,
    maxHeight: MIN_TOUCH * 2,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.inputBackground,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  enviar: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  enviarTexto: {
    color: colors.onPrimary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  inactivo: { opacity: 0.5 },
});
