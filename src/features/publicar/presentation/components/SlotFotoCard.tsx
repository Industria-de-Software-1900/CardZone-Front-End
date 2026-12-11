import React, { useCallback, useRef } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";
import {
  esSlotObligatorio,
  etiquetaSlot,
  type EstadoFoto,
  type SlotFoto,
} from "../../domain/entities/FotoPublicacion";
import { useSoltarArchivoWeb } from "../hooks/useSoltarArchivoWeb";

interface Props {
  slot: SlotFoto;
  foto: EstadoFoto;
  /** Abre la cámara/galería (móvil) o el selector de archivos (web) para este slot. */
  onElegir: (slot: SlotFoto) => void;
  /** Solo web: archivo soltado sobre el slot. */
  onSoltarArchivo: (slot: SlotFoto, archivo: File) => void;
  onQuitar: (slot: SlotFoto) => void;
  onReintentar: (slot: SlotFoto) => void;
}

const ES_WEB = Platform.OS === "web";

export function SlotFotoCard({
  slot,
  foto,
  onElegir,
  onSoltarArchivo,
  onQuitar,
  onReintentar,
}: Props) {
  const etiqueta = etiquetaSlot(slot);
  const obligatoria = esSlotObligatorio(slot);
  const zonaRef = useRef<React.ComponentRef<typeof Pressable>>(null);

  const alSoltar = useCallback(
    (archivo: File) => onSoltarArchivo(slot, archivo),
    [onSoltarArchivo, slot],
  );
  const arrastrando = useSoltarArchivoWeb(zonaRef, alSoltar);

  const archivo = foto.estado === "vacia" ? null : foto.archivo;
  const subiendo = foto.estado === "subiendo";

  return (
    <View style={styles.contenedor}>
      <View style={styles.encabezado}>
        <Text style={styles.etiqueta}>{etiqueta}</Text>
        <Text style={[styles.chip, obligatoria && styles.chipObligatoria]}>
          {obligatoria ? "Obligatoria" : "Opcional"}
        </Text>
      </View>

      <Pressable
        ref={zonaRef}
        onPress={() => onElegir(slot)}
        disabled={subiendo}
        accessibilityRole="button"
        accessibilityLabel={
          archivo
            ? `Reemplazar foto ${etiqueta}`
            : `Agregar foto ${etiqueta}${obligatoria ? ", obligatoria" : ""}`
        }
        accessibilityState={{ busy: subiendo, disabled: subiendo }}
        style={({ pressed }) => [
          styles.zona,
          !archivo && styles.zonaVacia,
          foto.estado === "subida" && styles.zonaSubida,
          foto.estado === "error" && styles.zonaError,
          arrastrando && styles.zonaArrastrando,
          pressed && styles.presionado,
        ]}
      >
        {archivo ? (
          <Image
            source={{ uri: archivo.uri }}
            style={styles.imagen}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
        ) : (
          <View style={styles.vacio}>
            <Text style={styles.mas}>+</Text>
            <Text style={styles.ayuda}>
              {ES_WEB ? "Arrastra o elige un archivo" : "Cámara o galería"}
            </Text>
          </View>
        )}

        {subiendo ? (
          <View style={styles.capa} accessibilityLiveRegion="polite">
            <ActivityIndicator color={colors.onPrimary} />
            <Text style={styles.capaTexto}>Subiendo…</Text>
          </View>
        ) : null}

        {foto.estado === "subida" ? (
          <View style={styles.insignia} accessibilityLabel="Foto subida">
            <Text style={styles.insigniaTexto}>✓</Text>
          </View>
        ) : null}

        {arrastrando ? (
          <View style={styles.capa}>
            <Text style={styles.capaTexto}>Suelta la imagen aquí</Text>
          </View>
        ) : null}
      </Pressable>

      {foto.estado === "error" ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {foto.mensaje}
        </Text>
      ) : null}

      {archivo ? (
        <View style={styles.acciones}>
          {foto.estado === "error" ? (
            <AccionTexto
              texto="Reintentar"
              etiqueta={`Reintentar subida de ${etiqueta}`}
              onPress={() => onReintentar(slot)}
            />
          ) : (
            <AccionTexto
              texto="Reemplazar"
              etiqueta={`Reemplazar foto ${etiqueta}`}
              onPress={() => onElegir(slot)}
              deshabilitado={subiendo}
            />
          )}
          <AccionTexto
            texto={subiendo ? "Cancelar" : "Quitar"}
            etiqueta={`${subiendo ? "Cancelar subida de" : "Quitar foto"} ${etiqueta}`}
            onPress={() => onQuitar(slot)}
            peligro
          />
        </View>
      ) : null}
    </View>
  );
}

function AccionTexto({
  texto,
  etiqueta,
  onPress,
  deshabilitado = false,
  peligro = false,
}: {
  texto: string;
  etiqueta: string;
  onPress: () => void;
  deshabilitado?: boolean;
  peligro?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      accessibilityState={{ disabled: deshabilitado }}
      style={deshabilitado ? styles.accionInactiva : undefined}
    >
      <Text style={[styles.accionTexto, peligro && styles.accionPeligro]}>
        {texto}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    gap: spacing.xs,
  },
  encabezado: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.xs,
  },
  etiqueta: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  chip: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: 10,
  },
  chipObligatoria: {
    color: colors.primary,
    fontFamily: fonts.label,
  },
  zona: {
    width: "100%",
    aspectRatio: 3 / 4,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  zonaVacia: {
    borderStyle: "dashed",
  },
  zonaSubida: {
    borderColor: colors.success,
  },
  zonaError: {
    borderColor: colors.error,
  },
  zonaArrastrando: {
    borderColor: colors.primary,
    borderStyle: "solid",
    backgroundColor: "rgba(7, 153, 245, 0.1)",
  },
  presionado: {
    opacity: 0.85,
  },
  imagen: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  vacio: {
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  mas: {
    color: colors.primary,
    fontFamily: fonts.h2,
    fontSize: 28,
  },
  ayuda: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
    textAlign: "center",
  },
  capa: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(8, 10, 13, 0.65)",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  capaTexto: {
    color: colors.onPrimary,
    fontFamily: fonts.label,
    fontSize: fontSizes.bodySmall,
    textAlign: "center",
  },
  insignia: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.success,
    alignItems: "center",
    justifyContent: "center",
  },
  insigniaTexto: {
    color: colors.onPrimary,
    fontFamily: fonts.button,
    fontSize: fontSizes.bodySmall,
  },
  error: {
    color: colors.errorText,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
  acciones: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: spacing.xs,
  },
  accionTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.bodySmall,
  },
  accionPeligro: {
    color: colors.error,
  },
  accionInactiva: {
    opacity: 0.5,
  },
});
