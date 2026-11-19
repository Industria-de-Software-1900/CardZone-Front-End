import React, { forwardRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput } from "react-native";
import { colors, fontSizes, fonts, MIN_TOUCH, spacing } from "../theme/tokens";
import { TextField, TextFieldProps } from "./TextField";

type Props = Omit<
  TextFieldProps,
  "secureTextEntry" | "accessory" | "autoCapitalize" | "autoCorrect"
>;

/** Campo de contraseña con botón para mostrarla u ocultarla. */
export const PasswordField = forwardRef<
  React.ElementRef<typeof TextInput>,
  Props
>(function PasswordField(props, ref) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      ref={ref}
      {...props}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      accessory={
        <Pressable
          onPress={() => setVisible((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={
            visible ? "Ocultar contraseña" : "Mostrar contraseña"
          }
          hitSlop={8}
          style={styles.boton}
        >
          <Text style={styles.texto}>{visible ? "Ocultar" : "Mostrar"}</Text>
        </Pressable>
      }
    />
  );
});

const styles = StyleSheet.create({
  boton: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    paddingLeft: spacing.md,
  },
  texto: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.label,
  },
});
