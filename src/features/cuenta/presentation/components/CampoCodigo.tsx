import React, { useRef } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";
import { extraerCodigo, LONGITUD_CODIGO } from "../../domain/Cuenta";

interface Props {
  valor: string;
  onCambiar: (codigo: string) => void;
  error?: boolean;
  deshabilitado?: boolean;
}

/**
 * Seis casillas para el código. Pegar en cualquiera reparte los dígitos, y el teclado
 * del sistema puede autocompletar el código recibido por SMS o correo.
 */
export function CampoCodigo({ valor, onCambiar, error, deshabilitado }: Props) {
  const refs = useRef<(React.ElementRef<typeof TextInput> | null)[]>([]);
  const digitos = Array.from(
    { length: LONGITUD_CODIGO },
    (_, i) => valor[i] ?? "",
  );

  const enfocar = (i: number) =>
    refs.current[Math.max(0, Math.min(i, LONGITUD_CODIGO - 1))]?.focus();

  const cambiar = (texto: string, i: number) => {
    const limpio = extraerCodigo(texto);
    if (limpio.length > 1) {
      // Pegado o autocompletado: reemplaza el código completo.
      onCambiar(limpio);
      enfocar(limpio.length);
      return;
    }
    const nuevo = [...digitos];
    nuevo[i] = limpio;
    onCambiar(nuevo.join("").slice(0, LONGITUD_CODIGO));
    if (limpio) enfocar(i + 1);
  };

  const borrar = (key: string, i: number) => {
    if (key !== "Backspace" || digitos[i] || i === 0) return;
    const nuevo = [...digitos];
    nuevo[i - 1] = "";
    onCambiar(nuevo.join(""));
    enfocar(i - 1);
  };

  return (
    <View style={styles.fila}>
      {digitos.map((d, i) => (
        <TextInput
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          style={[
            styles.casilla,
            d ? styles.conValor : null,
            error ? styles.conError : null,
          ]}
          value={d}
          editable={!deshabilitado}
          onChangeText={(t) => cambiar(t, i)}
          onKeyPress={({ nativeEvent }) => borrar(nativeEvent.key, i)}
          keyboardType="number-pad"
          // Sin maxLength=1: así el pegado de 6 dígitos llega completo.
          maxLength={LONGITUD_CODIGO}
          selectTextOnFocus
          textAlign="center"
          textContentType={i === 0 ? "oneTimeCode" : "none"}
          autoComplete={i === 0 ? "one-time-code" : "off"}
          accessibilityLabel={`Dígito ${i + 1} de ${LONGITUD_CODIGO}`}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: "row", gap: spacing.xs },
  casilla: {
    flex: 1,
    height: 48,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h2,
  },
  conValor: { borderColor: colors.primary },
  conError: { borderColor: colors.error },
});
