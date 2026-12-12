import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { StyleSheet, View } from "react-native";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
import type { AuthStackParamList } from "../../../../navigation/types";
import { spacing } from "../../../../theme/tokens";

type Props = NativeStackScreenProps<AuthStackParamList, "SeguimientoPedido">;

/**
 * Destino de cada fila del historial. El seguimiento completo del pedido
 * (línea de tiempo, acciones) corresponde a su propia HU.
 */
export function SeguimientoPedidoScreen({ navigation, route }: Props) {
  return (
    <MarcoPrincipal pestana="perfil">
      <View style={styles.contenedor}>
        <EstadoVacio
          icono="📦"
          titulo={`Pedido #${route.params.id}`}
          mensaje="El seguimiento detallado del pedido estará disponible pronto."
          accion={{
            texto: "Volver",
            onPress: () =>
              navigation.canGoBack()
                ? navigation.goBack()
                : navigation.navigate("MisPedidos", {}),
          }}
        />
      </View>
    </MarcoPrincipal>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, justifyContent: "center", padding: spacing.lg },
});
