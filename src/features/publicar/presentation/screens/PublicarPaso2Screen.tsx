import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TopNavBar } from "../../../../components/TopNavBar";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";
import { useBorradorPublicacionStore } from "../../infrastructure/store/useBorradorPublicacionStore";
import { PublicarStepper } from "../components/PublicarStepper";

type Props = NativeStackScreenProps<AuthStackParamList, "PublicarPaso2">;

/**
 * Pantalla puente del Paso 2 de 3 para validar la navegación desde Paso 1
 * y confirmar que al volver se conserva el borrador en memoria.
 */
export function PublicarPaso2Screen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { estaAutenticado } = useAuthState();
  const { borrador } = useBorradorPublicacionStore();

  const nombreArticulo =
    borrador.categoria === "carta"
      ? borrador.carta.nombre
      : borrador.videojuego.nombre;

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        estaAutenticado={estaAutenticado}
        onLogin={() => navigation.navigate("Login")}
        onExplorar={() => navigation.navigate("Explorar")}
        onPerfil={() => navigation.navigate("Perfil")}
        onVender={() => {}}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.md },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.columna}>
          <Text style={styles.titulo} accessibilityRole="header">
            Publicar artículo
          </Text>

          <PublicarStepper pasoActual={2} />

          <View style={styles.tarjeta}>
            <Text style={styles.subtitulo}>Paso 2 · Fotos (próxima HU)</Text>
            <Text style={styles.descripcion}>
              El borrador del artículo{" "}
              <Text style={styles.resaltado}>{nombreArticulo}</Text> (
              {borrador.categoria === "carta" ? "Carta" : "Videojuego"}) se
              conserva en memoria. Puedes volver al Paso 1 sin perder lo que
              escribiste.
            </Text>

            <PrimaryButton title="Volver" onPress={() => navigation.goBack()} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  columna: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    gap: spacing.xl,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h1,
  },
  tarjeta: {
    width: "100%",
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  subtitulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  descripcion: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    lineHeight: 22,
  },
  resaltado: {
    color: colors.primary,
    fontFamily: fonts.button,
  },
});
