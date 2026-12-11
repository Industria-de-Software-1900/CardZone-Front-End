import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TopNavBar } from "../../../../components/TopNavBar";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import type { AuthStackParamList } from "../../../../navigation/types";
import { colors, fontSizes, fonts, spacing } from "../../../../theme/tokens";

type Props = NativeStackScreenProps<AuthStackParamList, "PublicacionDetalle">;

/** Pantalla provisional: la ruta ya existe para que las tarjetas naveguen; el detalle llega con su propia historia. */
export function PublicacionDetalleScreen({ navigation }: Props) {
  const { estaAutenticado } = useAuthState();
  return (
    <View style={styles.pantalla}>
      <TopNavBar
        estaAutenticado={estaAutenticado}
        onBuscar={(q) => navigation.navigate("Explorar", { q })}
        onLogin={() => navigation.navigate("Login")}
        onExplorar={() => navigation.navigate("Inicio")}
        onPerfil={() => navigation.navigate("Perfil")}
        onVender={() => navigation.navigate("PublicarPaso1")}
      />
      <View style={styles.contenido}>
        <Text style={styles.titulo} accessibilityRole="header">
          Detalle próximamente
        </Text>
        <Text style={styles.texto}>
          Estamos preparando la ficha completa de la publicación.
        </Text>
        <PrimaryButton title="Volver" onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenido: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.lg,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  texto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
});
