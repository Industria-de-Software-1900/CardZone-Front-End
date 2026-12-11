import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, fonts, spacing } from "../../../../theme/tokens";

export type PasoPublicar = 1 | 2 | 3;

interface PasoConfig {
  numero: PasoPublicar;
  etiqueta: string;
}

const PASOS: readonly PasoConfig[] = [
  { numero: 1, etiqueta: "Detalles" },
  { numero: 2, etiqueta: "Fotos" },
  { numero: 3, etiqueta: "Precio" },
];

interface Props {
  pasoActual: PasoPublicar;
}

export function PublicarStepper({ pasoActual }: Props) {
  return (
    <View
      style={styles.contenedor}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 1, max: 3, now: pasoActual }}
      accessibilityLabel={`Paso ${pasoActual} de 3`}
    >
      <View style={styles.filaPasos}>
        {PASOS.map((paso, idx) => {
          const activo = paso.numero === pasoActual;
          const completado = paso.numero < pasoActual;
          return (
            <React.Fragment key={paso.numero}>
              <View style={styles.itemPaso}>
                <View
                  style={[
                    styles.circulo,
                    (activo || completado) && styles.circuloActivo,
                  ]}
                >
                  <Text
                    style={[
                      styles.numero,
                      (activo || completado) && styles.numeroActivo,
                    ]}
                  >
                    {completado ? "✓" : paso.numero}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.etiqueta,
                    (activo || completado) && styles.etiquetaActiva,
                  ]}
                >
                  {paso.etiqueta}
                </Text>
              </View>
              {idx < PASOS.length - 1 ? (
                <View
                  style={[
                    styles.linea,
                    paso.numero < pasoActual && styles.lineaCompletada,
                  ]}
                />
              ) : null}
            </React.Fragment>
          );
        })}
      </View>
      <Text style={styles.indicadorTexto}>Paso {pasoActual} de 3</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    width: "100%",
    alignItems: "center",
    gap: spacing.sm,
  },
  filaPasos: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  itemPaso: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  circulo: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  circuloActivo: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  numero: {
    color: colors.textSecondary,
    fontFamily: fonts.button,
    fontSize: fontSizes.bodySmall,
  },
  numeroActivo: {
    color: colors.onPrimary,
  },
  etiqueta: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  etiquetaActiva: {
    color: colors.primary,
    fontFamily: fonts.button,
  },
  linea: {
    flex: 1,
    maxWidth: 36,
    height: 2,
    backgroundColor: colors.border,
    marginHorizontal: spacing.sm,
  },
  lineaCompletada: {
    backgroundColor: colors.primary,
  },
  indicadorTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
});
