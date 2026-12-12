import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TextField } from "../../../../components/TextField";
import { formatearLempiras } from "../../../../core/format/moneda";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";

export interface PropsModalMonto {
  visible: boolean;
  titulo: string;
  /** Producto sobre el que se negocia. */
  producto: string;
  precioPublicado: number;
  /** Monto vigente de la otra parte (solo en contraofertas). */
  montoActual?: { etiqueta: string; monto: number };
  /** Ayuda bajo el campo, por ejemplo el mínimo permitido. */
  ayuda?: string;
  monto: string;
  errorMonto: string | null;
  errorGeneral: string | null;
  enviando: boolean;
  textoEnviar: string;
  onCambiarMonto: (valor: string) => void;
  onSalirDelCampo: () => void;
  onEnviar: () => void;
  onCerrar: () => void;
  /** Tras enviar: mensaje de éxito y la acción principal (por ejemplo "Ir al chat"). */
  exito?: { mensaje: string; textoAccion: string; onAccion: () => void } | null;
  /** Acción extra cuando hay un error con salida (por ejemplo una oferta ya en curso). */
  accionError?: { texto: string; onPress: () => void } | null;
}

/** Formulario de un monto: oferta inicial del comprador o contraoferta de cualquiera de las partes. */
export function ModalMontoOferta({
  visible,
  titulo,
  producto,
  precioPublicado,
  montoActual,
  ayuda,
  monto,
  errorMonto,
  errorGeneral,
  enviando,
  textoEnviar,
  onCambiarMonto,
  onSalirDelCampo,
  onEnviar,
  onCerrar,
  exito,
  accionError,
}: PropsModalMonto) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCerrar}
    >
      <View style={styles.fondo}>
        <View style={styles.tarjeta} accessibilityViewIsModal>
          <Text style={styles.titulo} accessibilityRole="header">
            {exito ? "¡Listo!" : titulo}
          </Text>

          {exito ? (
            <>
              <Text
                style={styles.exito}
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
              >
                ✓ {exito.mensaje}
              </Text>
              <PrimaryButton
                title={exito.textoAccion}
                onPress={exito.onAccion}
              />
              <BotonTexto texto="Cerrar" onPress={onCerrar} />
            </>
          ) : (
            <>
              <Text style={styles.producto} numberOfLines={2}>
                {producto}
              </Text>
              <View style={styles.referencia}>
                <Text style={styles.clave}>Precio publicado</Text>
                <Text style={styles.valor}>
                  {formatearLempiras(precioPublicado)}
                </Text>
              </View>
              {montoActual ? (
                <View style={styles.referencia}>
                  <Text style={styles.clave}>{montoActual.etiqueta}</Text>
                  <Text style={styles.valor}>
                    {formatearLempiras(montoActual.monto)}
                  </Text>
                </View>
              ) : null}

              <TextField
                label="Su oferta"
                prefix="L"
                value={monto}
                onChangeText={onCambiarMonto}
                onBlur={onSalirDelCampo}
                onSubmitEditing={onEnviar}
                keyboardType="decimal-pad"
                inputMode="decimal"
                placeholder="0.00"
                returnKeyType="send"
                editable={!enviando}
                hint={ayuda}
                error={errorMonto ?? undefined}
              />
              <ErrorMessage message={errorGeneral ?? undefined} />
              {accionError ? (
                <BotonTexto
                  texto={accionError.texto}
                  onPress={accionError.onPress}
                />
              ) : null}

              <PrimaryButton
                title={textoEnviar}
                onPress={onEnviar}
                loading={enviando}
                disabled={enviando}
                loadingLabel="Enviando oferta"
              />
              <BotonTexto
                texto="Cancelar"
                onPress={onCerrar}
                deshabilitado={enviando}
              />
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

function BotonTexto({
  texto,
  onPress,
  deshabilitado = false,
}: {
  texto: string;
  onPress: () => void;
  deshabilitado?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityLabel={texto}
      accessibilityState={{ disabled: deshabilitado }}
      style={styles.botonTexto}
    >
      <Text style={styles.botonTextoTexto}>{texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  tarjeta: {
    width: "100%",
    maxWidth: 420,
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  titulo: { color: colors.text, fontFamily: fonts.h2, fontSize: fontSizes.h2 },
  producto: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.body,
  },
  referencia: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  clave: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  valor: {
    color: colors.text,
    fontFamily: fonts.price,
    fontSize: fontSizes.price,
  },
  exito: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.body,
  },
  botonTexto: {
    minHeight: MIN_TOUCH,
    alignItems: "center",
    justifyContent: "center",
  },
  botonTextoTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
