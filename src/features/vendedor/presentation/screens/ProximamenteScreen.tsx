import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { StyleSheet, View } from "react-native";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
import type { AuthStackParamList } from "../../../../navigation/types";
import { spacing } from "../../../../theme/tokens";

type Props = NativeStackScreenProps<AuthStackParamList, "Proximamente">;

/** Destino provisional de las opciones del panel cuyo flujo aún no existe (pedidos, ofertas, ventas…). */
export function ProximamenteScreen({ navigation, route }: Props) {
  return (
    <MarcoPrincipal pestana="perfil">
      <View style={styles.contenido}>
        <EstadoVacio
          icono="🛠️"
          titulo={route.params.titulo}
          mensaje="Esta sección estará disponible pronto."
          accion={{ texto: "Volver", onPress: () => navigation.goBack() }}
        />
      </View>
    </MarcoPrincipal>
  );
}

const styles = StyleSheet.create({
  contenido: { flex: 1, padding: spacing.lg },
});
