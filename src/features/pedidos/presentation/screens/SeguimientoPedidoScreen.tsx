import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import { SeccionPago } from "../../../pagos/presentation/components/SeccionPago";
import { useDependenciasPagos } from "../../../pagos/presentation/DependenciasPagos";
import { usePagoPedido } from "../../../pagos/presentation/hooks/usePagoPedido";
import { FormularioCalificacion } from "../../../resenas/presentation/components/Resenas";
import { requiereComprobante } from "../../domain/entities/Pedido";

type Props = NativeStackScreenProps<AuthStackParamList, "SeguimientoPedido">;

/**
 * Seguimiento de un pedido. Por ahora muestra el pago por transferencia
 * (HU-10.1); la línea de tiempo del envío corresponde a su propia HU.
 */
export function SeguimientoPedidoScreen({ navigation, route }: Props) {
  const { id, metodoPago, estado, contraparte } = route.params;

  const volver = () =>
    navigation.canGoBack()
      ? navigation.goBack()
      : navigation.navigate("MisPedidos", {});

  return (
    <MarcoPrincipal pestana="perfil">
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.columna}>
          <Pressable
            onPress={volver}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            style={styles.volver}
          >
            <Text style={styles.volverTexto}>‹ Volver</Text>
          </Pressable>
          <Text style={styles.titulo} accessibilityRole="header">
            Pedido #{id.slice(0, 8).toUpperCase()}
          </Text>
          {estado === "Completado" ? (
            <FormularioCalificacion pedidoId={id} contraparte={contraparte} />
          ) : null}
          {requiereComprobante(metodoPago) ? (
            <PagoPorTransferencia
              pedidoId={id}
              onSesion={() => navigation.replace("Login")}
            />
          ) : (
            <View style={styles.pagoAlRecibir}>
              <Text style={styles.subtitulo}>Pedido confirmado</Text>
              <Text style={styles.texto}>
                {metodoPago === "Efectivo"
                  ? "Pagarás en efectivo al recibir el artículo en el punto de encuentro."
                  : "Pagarás a la empresa de encomienda al recibir el artículo."}
              </Text>
              <Text style={styles.texto}>
                El vendedor ya fue notificado de tu compra.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </MarcoPrincipal>
  );
}

function PagoPorTransferencia({
  pedidoId,
  onSesion,
}: {
  pedidoId: string;
  onSesion: () => void;
}) {
  const vm = usePagoPedido(useDependenciasPagos(), pedidoId);
  useEffect(() => {
    if (vm.sesionExpirada) onSesion();
  }, [vm.sesionExpirada, onSesion]);
  return <SeccionPago vm={vm} />;
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: spacing.lg, paddingBottom: spacing.xxl },
  columna: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  volver: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  volverTexto: { color: colors.primary, fontFamily: fonts.label },
  titulo: { color: colors.text, fontFamily: fonts.h2, fontSize: fontSizes.h2 },
  pagoAlRecibir: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  subtitulo: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  texto: { color: colors.textSecondary, fontFamily: fonts.body },
});
