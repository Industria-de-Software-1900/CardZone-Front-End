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
  spacing,
} from "../../../../theme/tokens";
import { SeccionPago } from "../../../pagos/presentation/components/SeccionPago";
import { useDependenciasPagos } from "../../../pagos/presentation/DependenciasPagos";
import { usePagoPedido } from "../../../pagos/presentation/hooks/usePagoPedido";

type Props = NativeStackScreenProps<AuthStackParamList, "SeguimientoPedido">;

/**
 * Seguimiento de un pedido. Por ahora muestra el pago por transferencia
 * (HU-10.1); la línea de tiempo del envío corresponde a su propia HU.
 */
export function SeguimientoPedidoScreen({ navigation, route }: Props) {
  const pagos = useDependenciasPagos();
  const vm = usePagoPedido(pagos, route.params.id);

  useEffect(() => {
    if (vm.sesionExpirada) navigation.replace("Login");
  }, [vm.sesionExpirada, navigation]);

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
            Pedido #{route.params.id.slice(0, 8).toUpperCase()}
          </Text>
          <SeccionPago vm={vm} />
        </View>
      </ScrollView>
    </MarcoPrincipal>
  );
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
});
