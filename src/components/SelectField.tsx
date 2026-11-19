import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../theme/tokens";
import { ErrorMessage } from "./ErrorMessage";

export interface OpcionSelect {
  id: string;
  etiqueta: string;
  descripcion?: string;
}

interface Props {
  label: string;
  placeholder?: string;
  valorId?: string | null;
  opciones: readonly OpcionSelect[];
  onSeleccionar: (id: string) => void;
  /** Se llama al cerrar la lista (sirve para marcar el campo como tocado). */
  onCerrar?: () => void;
  error?: string;
  cargando?: boolean;
  /** Si las opciones no se pudieron cargar. Muestra el mensaje y un botón para reintentar. */
  errorCarga?: string;
  onReintentar?: () => void;
}

/**
 * Selector de lista. React Native no trae un selector igual en web y en Android,
 * así que se usa un modal con lista, que se comporta igual en ambos.
 */
export function SelectField({
  label,
  placeholder = "Seleccione",
  valorId,
  opciones,
  onSeleccionar,
  onCerrar,
  error,
  cargando = false,
  errorCarga,
  onReintentar,
}: Props) {
  const [abierto, setAbierto] = useState(false);
  const seleccionada = opciones.find((o) => o.id === valorId);
  const deshabilitado = cargando || opciones.length === 0;

  const cerrar = () => {
    setAbierto(false);
    onCerrar?.();
  };

  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{label}</Text>
      <Pressable
        onPress={() => setAbierto(true)}
        disabled={deshabilitado}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${seleccionada ? seleccionada.etiqueta : "sin seleccionar"}`}
        accessibilityState={{ disabled: deshabilitado, busy: cargando }}
        style={[
          styles.fila,
          !!error && styles.filaError,
          deshabilitado && styles.deshabilitado,
        ]}
      >
        <Text
          style={[styles.valor, !seleccionada && styles.placeholder]}
          numberOfLines={1}
        >
          {cargando
            ? "Cargando…"
            : seleccionada
              ? seleccionada.etiqueta
              : placeholder}
        </Text>
        <Text style={styles.flecha}>▾</Text>
      </Pressable>

      <ErrorMessage message={error ?? errorCarga} />
      {errorCarga && onReintentar ? (
        <Pressable
          onPress={onReintentar}
          accessibilityRole="button"
          style={styles.reintentar}
        >
          <Text style={styles.reintentarTexto}>Reintentar</Text>
        </Pressable>
      ) : null}

      <Modal
        visible={abierto}
        transparent
        animationType="slide"
        onRequestClose={cerrar}
      >
        <View style={styles.fondo}>
          <View style={styles.hoja}>
            <Text style={styles.titulo} accessibilityRole="header">
              {label}
            </Text>
            <FlatList
              data={opciones}
              keyExtractor={(o) => o.id}
              renderItem={({ item }) => {
                const activa = item.id === valorId;
                return (
                  <Pressable
                    onPress={() => {
                      onSeleccionar(item.id);
                      cerrar();
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: activa }}
                    style={styles.opcion}
                  >
                    <View style={styles.opcionTextos}>
                      <Text style={styles.opcionEtiqueta}>{item.etiqueta}</Text>
                      {item.descripcion ? (
                        <Text style={styles.opcionDescripcion}>
                          {item.descripcion}
                        </Text>
                      ) : null}
                    </View>
                    {activa ? <Text style={styles.marca}>✓</Text> : null}
                  </Pressable>
                );
              }}
            />
            <Pressable
              onPress={cerrar}
              accessibilityRole="button"
              style={styles.cerrar}
            >
              <Text style={styles.cerrarTexto}>Cerrar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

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
  filaError: { borderColor: colors.error, borderWidth: 1.5 },
  deshabilitado: { opacity: 0.6 },
  valor: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: fontSizes.body,
  },
  placeholder: { color: colors.placeholder },
  flecha: {
    color: colors.textSecondary,
    fontSize: fontSizes.body,
    marginLeft: spacing.sm,
  },
  reintentar: { minHeight: MIN_TOUCH, justifyContent: "center" },
  reintentarTexto: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.label,
  },
  fondo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  hoja: {
    maxHeight: "70%",
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: fontSizes.body,
    marginBottom: spacing.md,
  },
  opcion: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: MIN_TOUCH,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  opcionTextos: { flex: 1 },
  opcionEtiqueta: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.body,
  },
  opcionDescripcion: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  marca: {
    color: colors.primary,
    fontFamily: fonts.bold,
    fontSize: fontSizes.body,
  },
  cerrar: {
    minHeight: MIN_TOUCH,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.sm,
  },
  cerrarTexto: {
    color: colors.primary,
    fontFamily: fonts.bold,
    fontSize: fontSizes.body,
  },
});
