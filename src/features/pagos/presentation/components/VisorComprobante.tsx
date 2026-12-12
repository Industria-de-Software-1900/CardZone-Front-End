import React, { useState } from "react";
import {
  Image,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import { esPdf } from "../../domain/entities/PagoPedido";
import type { ArchivoVisible } from "./VistaComprobante";

/**
 * Comprobante en pantalla completa. Imagen con zoom (tocar alterna 1x/2x);
 * PDF incrustado en web y abierto con el visor del sistema en móvil.
 */
export function VisorComprobante({
  archivo,
  onCerrar,
}: {
  archivo: ArchivoVisible | null;
  onCerrar: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [zoom, setZoom] = useState(1);
  const cerrar = () => {
    setZoom(1);
    onCerrar();
  };
  const remoto = archivo ? /^https?:/i.test(archivo.uri) : false;

  return (
    <Modal
      visible={archivo !== null}
      animationType="fade"
      onRequestClose={cerrar}
      supportedOrientations={["portrait", "landscape"]}
    >
      <View style={styles.fondo}>
        {archivo && esPdf(archivo.mimeType) ? (
          Platform.OS === "web" ? (
            React.createElement("iframe", {
              src: archivo.uri,
              title: archivo.nombre,
              style: { border: 0, width: "100%", height: "100%" },
            })
          ) : (
            <View style={styles.centrado}>
              <Text style={styles.pdfIcono}>📄</Text>
              <Text style={styles.nombre}>{archivo.nombre}</Text>
              {remoto ? (
                <Pressable
                  accessibilityRole="button"
                  style={styles.boton}
                  onPress={() => void Linking.openURL(archivo.uri)}
                >
                  <Text style={styles.botonTexto}>Abrir PDF</Text>
                </Pressable>
              ) : (
                <Text style={styles.nota}>
                  Podrás abrir el PDF cuando esté enviado.
                </Text>
              )}
            </View>
          )
        ) : archivo ? (
          <ScrollView
            contentContainerStyle={styles.centrado}
            maximumZoomScale={4}
            minimumZoomScale={1}
            bouncesZoom
          >
            <ScrollView
              horizontal
              contentContainerStyle={styles.centrado}
              scrollEnabled={zoom > 1}
            >
              <Pressable
                onPress={() => setZoom((z) => (z === 1 ? 2 : 1))}
                accessibilityLabel={
                  zoom === 1 ? "Ampliar comprobante" : "Reducir comprobante"
                }
              >
                <Image
                  source={{ uri: archivo.uri }}
                  style={{ width: width * zoom, height: height * zoom }}
                  resizeMode="contain"
                />
              </Pressable>
            </ScrollView>
          </ScrollView>
        ) : null}

        <Pressable
          onPress={cerrar}
          accessibilityRole="button"
          accessibilityLabel="Cerrar comprobante"
          style={[styles.cerrar, { top: insets.top + spacing.sm }]}
        >
          <Text style={styles.cerrarTexto}>✕</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colors.visorFondo },
  centrado: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    padding: spacing.lg,
  },
  pdfIcono: { fontSize: 56 },
  nombre: { color: colors.text, fontFamily: fonts.label, fontSize: 14 },
  nota: { color: colors.textSecondary, fontFamily: fonts.body },
  boton: {
    minHeight: MIN_TOUCH,
    paddingHorizontal: spacing.xl,
    justifyContent: "center",
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  botonTexto: { color: colors.onPrimary, fontFamily: fonts.button },
  cerrar: {
    position: "absolute",
    right: spacing.lg,
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.overlayTenue,
  },
  cerrarTexto: { color: colors.text, fontSize: fontSizes.icon },
});
