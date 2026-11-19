import React, { forwardRef, ReactNode, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { colors, fontSizes, fonts, radius, spacing } from "../theme/tokens";
import { ErrorMessage } from "./ErrorMessage";

export interface TextFieldProps extends Omit<TextInputProps, "style"> {
  label: string;
  error?: string;
  hint?: string;
  /** Texto fijo a la izquierda, por ejemplo «+504». */
  prefix?: string;
  /** Elemento a la derecha, por ejemplo el botón de mostrar contraseña. */
  accessory?: ReactNode;
}

/** Campo de texto del sistema de diseño: etiqueta visible, estados de foco y de error. */
export const TextField = forwardRef<
  React.ElementRef<typeof TextInput>,
  TextFieldProps
>(function TextField(
  { label, error, hint, prefix, accessory, onFocus, onBlur, ...inputProps },
  ref,
) {
  const [enfocado, setEnfocado] = useState(false);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{label}</Text>
      <View
        style={[
          styles.fila,
          enfocado && styles.filaEnfocada,
          !!error && styles.filaError,
        ]}
      >
        {prefix ? <Text style={styles.prefijo}>{prefix}</Text> : null}
        <TextInput
          ref={ref}
          style={styles.input}
          placeholderTextColor={colors.placeholder}
          accessibilityLabel={label}
          onFocus={(e) => {
            setEnfocado(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setEnfocado(false);
            onBlur?.(e);
          }}
          {...inputProps}
        />
        {accessory}
      </View>
      {hint && !error ? <Text style={styles.ayuda}>{hint}</Text> : null}
      <ErrorMessage message={error} />
    </View>
  );
});

const styles = StyleSheet.create({
  contenedor: { width: "100%" },
  etiqueta: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
    marginBottom: spacing.xs,
  },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
  },
  filaEnfocada: { borderColor: colors.primary, borderWidth: 1.5 },
  filaError: { borderColor: colors.error, borderWidth: 1.5 },
  prefijo: {
    color: colors.textSecondary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.body,
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    height: 50,
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: fontSizes.body,
    ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : {}),
  },
  ayuda: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    marginTop: spacing.xs,
  },
});
