import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { TopNavBar } from "../../../../components/TopNavBar";
import type { AuthStackParamList } from "../../../../navigation/types";
import { colors, fontSizes, fonts, spacing } from "../../../../theme/tokens";
import { useDependenciasAuth } from "../DependenciasAuth";

type Props = NativeStackScreenProps<AuthStackParamList, "Explorar">;

export function ExplorarScreen({ navigation }: Props) {
  const { obtenerSesion } = useDependenciasAuth();
  const [autenticado, setAutenticado] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let activo = true;
      obtenerSesion.ejecutar().then((sesion) => {
        if (activo) setAutenticado(Boolean(sesion?.token));
      });
      return () => {
        activo = false;
      };
    }, [obtenerSesion]),
  );

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        autenticado={autenticado}
        onLogin={() => navigation.navigate("Login")}
        onPerfil={() => navigation.navigate("Perfil")}
        onExplorar={() => {}}
      />

      <View style={styles.contenido}>
        <Text style={styles.titulo} accessibilityRole="header">
          Explorar Catálogo
        </Text>
        <Text style={styles.subtitulo}>
          Bienvenido a CardZone. Aquí se listarán las cartas y productos
          disponibles.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contenido: {
    flex: 1,
    padding: spacing.xxl,
    maxWidth: 1200,
    width: "100%",
    alignSelf: "center",
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h1,
    marginBottom: spacing.sm,
  },
  subtitulo: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
});
