import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { formatearLempiras } from "../../../../core/format/moneda";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import type { AlertaBusqueda } from "../../domain/entities/Alerta";
import { resumenDeAlerta } from "../../domain/services/resumenDeAlerta";

interface Props {
  alerta: AlertaBusqueda;
  /** Nombre de la categoría (si se conoce); si no, se muestra su código. */
  nombreCategoria?: string;
  enCurso: boolean;
  error?: string;
  onAlternar: (alerta: AlertaBusqueda) => void;
  onEliminar: (alerta: AlertaBusqueda) => void;
}

/** Alerta guardada: criterios, estado (Activa/Pausada) y acciones. */
export function TarjetaAlerta({
  alerta,
  nombreCategoria,
  enCurso,
  error,
  onAlternar,
  onEliminar,
}: Props) {
  const resumen = resumenDeAlerta(alerta, nombreCategoria, formatearLempiras);
  return (
    <View style={styles.tarjeta}>
      <View style={styles.cabecera}>
        <Text style={styles.titulo} numberOfLines={3}>
          {resumen}
        </Text>
        <View style={[styles.etiqueta, alerta.activa && styles.etiquetaActiva]}>
          <Text style={styles.etiquetaTexto}>
            {alerta.activa ? "Activa" : "Pausada"}
          </Text>
        </View>
      </View>
      <View style={styles.acciones}>
        <Pressable
          onPress={() => onAlternar(alerta)}
          disabled={enCurso}
          accessibilityRole="button"
          accessibilityLabel={
            alerta.activa ? "Pausar alerta" : "Activar alerta"
          }
          accessibilityState={{ disabled: enCurso, busy: enCurso }}
          style={[styles.boton, enCurso && styles.inactivo]}
        >
          <Text style={styles.botonTexto}>
            {alerta.activa ? "Pausar" : "Activar"}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => onEliminar(alerta)}
          disabled={enCurso}
          accessibilityRole="button"
          accessibilityLabel="Eliminar alerta"
          accessibilityState={{ disabled: enCurso }}
          style={[styles.boton, enCurso && styles.inactivo]}
        >
          <Text style={[styles.botonTexto, styles.peligro]}>Eliminar</Text>
        </Pressable>
        {enCurso ? (
          <ActivityIndicator
            color={colors.primary}
            accessibilityLabel="Procesando"
          />
        ) : null}
      </View>
      <ErrorMessage message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  cabecera: { flexDirection: "row", gap: spacing.md, alignItems: "flex-start" },
  titulo: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  etiqueta: {
    backgroundColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  etiquetaActiva: { backgroundColor: colors.success },
  etiquetaTexto: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
  },
  acciones: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
  boton: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inactivo: { opacity: 0.5 },
  botonTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  peligro: { color: colors.error },
});
