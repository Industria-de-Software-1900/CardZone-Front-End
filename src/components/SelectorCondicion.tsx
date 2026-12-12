import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { descripcionCorta } from "../core/condicion/condicion";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../theme/tokens";
import { ErrorMessage } from "./ErrorMessage";
import { EtiquetaCondicion } from "./EtiquetaCondicion";

/** Nivel de la guía de condiciones (GET /api/v1/catalogos → guiaCondiciones). */
export interface OpcionCondicion {
  /** Código del backend: NM, LP, CIB… */
  id: string;
  etiqueta: string;
  descripcion?: string;
  fotoUrl?: string;
}

interface Props {
  label: string;
  opciones: readonly OpcionCondicion[];
  valorId?: string | null;
  onSeleccionar: (id: string) => void;
  /** Marca el campo como tocado. */
  onCerrar?: () => void;
  error?: string;
  cargando?: boolean;
}

/**
 * Selector de condición con la escala única (HU-04.1): cada nivel con su
 * etiqueta de color y una descripción corta; "Ver guía" abre los ejemplos.
 */
export function SelectorCondicion({
  label,
  opciones,
  valorId,
  onSeleccionar,
  onCerrar,
  error,
  cargando = false,
}: Props) {
  const [guiaAbierta, setGuiaAbierta] = useState(false);

  return (
    <View style={styles.contenedor}>
      <View style={styles.cabecera}>
        <Text style={styles.label}>{label}</Text>
        {opciones.length > 0 ? (
          <Pressable
            onPress={() => setGuiaAbierta(true)}
            accessibilityRole="link"
            accessibilityLabel="Ver guía de condiciones"
            hitSlop={spacing.sm}
          >
            <Text style={styles.enlace}>Ver guía</Text>
          </Pressable>
        ) : null}
      </View>

      {cargando ? (
        <ActivityIndicator color={colors.primary} style={styles.cargando} />
      ) : (
        <View accessibilityRole="radiogroup" style={styles.lista}>
          {opciones.map((o) => {
            const activa = o.id === valorId;
            return (
              <Pressable
                key={o.id}
                onPress={() => {
                  onSeleccionar(o.id);
                  onCerrar?.();
                }}
                accessibilityRole="radio"
                accessibilityState={{ checked: activa }}
                accessibilityLabel={`${o.etiqueta}${o.descripcion ? `. ${descripcionCorta(o.descripcion)}` : ""}`}
                style={[
                  styles.opcion,
                  activa && styles.opcionActiva,
                  error && !valorId ? styles.opcionError : null,
                ]}
              >
                <View style={[styles.radio, activa && styles.radioActivo]}>
                  {activa ? <View style={styles.radioPunto} /> : null}
                </View>
                <EtiquetaCondicion codigo={o.id} />
                <View style={styles.textos}>
                  <Text style={styles.nombre}>{o.etiqueta}</Text>
                  {o.descripcion ? (
                    <Text style={styles.descripcion} numberOfLines={2}>
                      {descripcionCorta(o.descripcion)}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
      <ErrorMessage message={error} />

      <GuiaCondiciones
        visible={guiaAbierta}
        titulo={label}
        opciones={opciones}
        onCerrar={() => setGuiaAbierta(false)}
      />
    </View>
  );
}

/** Guía con foto de ejemplo y descripción completa por nivel. */
export function GuiaCondiciones({
  visible,
  titulo,
  opciones,
  onCerrar,
}: {
  visible: boolean;
  titulo: string;
  opciones: readonly OpcionCondicion[];
  onCerrar: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onCerrar}
      presentationStyle="pageSheet"
    >
      <View style={[styles.guia, { paddingTop: insets.top + spacing.md }]}>
        <View style={styles.guiaCabecera}>
          <Text style={styles.guiaTitulo} accessibilityRole="header">
            Guía de condiciones
          </Text>
          <Pressable
            onPress={onCerrar}
            accessibilityRole="button"
            accessibilityLabel="Cerrar guía"
            style={styles.cerrar}
          >
            <Text style={styles.cerrarTexto}>✕</Text>
          </Pressable>
        </View>
        <Text style={styles.guiaSubtitulo}>{titulo}</Text>
        <ScrollView
          contentContainerStyle={[
            styles.guiaLista,
            { paddingBottom: insets.bottom + spacing.xl },
          ]}
        >
          {opciones.map((o) => (
            <View key={o.id} style={styles.nivel}>
              {o.fotoUrl ? (
                <Image
                  source={{ uri: o.fotoUrl }}
                  style={styles.foto}
                  resizeMode="cover"
                  accessibilityLabel={`Ejemplo de ${o.etiqueta}`}
                />
              ) : (
                <View style={[styles.foto, styles.sinFoto]}>
                  <Text style={styles.sinFotoTexto}>Sin foto de ejemplo</Text>
                </View>
              )}
              <View style={styles.nivelTextos}>
                <View style={styles.nivelCabecera}>
                  <EtiquetaCondicion codigo={o.id} tamano="md" />
                  <Text style={styles.nombre}>{o.etiqueta}</Text>
                </View>
                {o.descripcion ? (
                  <Text style={styles.descripcionCompleta}>
                    {o.descripcion}
                  </Text>
                ) : null}
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: spacing.sm },
  cabecera: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: { color: colors.text, fontFamily: fonts.label, fontSize: 14 },
  enlace: {
    color: colors.primary,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
    textDecorationLine: "underline",
  },
  cargando: { marginVertical: spacing.md },
  lista: { gap: spacing.sm },
  opcion: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: MIN_TOUCH,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
  },
  opcionActiva: { borderColor: colors.primary },
  opcionError: { borderColor: colors.error },
  radio: {
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.textSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  radioActivo: { borderColor: colors.primary },
  radioPunto: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  textos: { flex: 1, gap: 2 },
  nombre: { color: colors.text, fontFamily: fonts.label, fontSize: 14 },
  descripcion: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  guia: { flex: 1, backgroundColor: colors.background },
  guiaCabecera: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
  },
  guiaTitulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  guiaSubtitulo: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xs,
  },
  cerrar: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    alignItems: "center",
    justifyContent: "center",
  },
  cerrarTexto: { color: colors.text, fontSize: fontSizes.icon },
  guiaLista: {
    padding: spacing.lg,
    gap: spacing.lg,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
  },
  nivel: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  foto: { width: "100%", height: 180, backgroundColor: colors.background },
  sinFoto: { alignItems: "center", justifyContent: "center" },
  sinFotoTexto: { color: colors.placeholder, fontFamily: fonts.body },
  nivelTextos: { padding: spacing.md, gap: spacing.sm },
  nivelCabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  descripcionCompleta: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    lineHeight: 20,
  },
});
