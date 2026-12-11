import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TopNavBar } from "../../../../components/TopNavBar";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  spacing,
} from "../../../../theme/tokens";

type Props = NativeStackScreenProps<AuthStackParamList, "PublicarCompletado">;

/**
 * Confirmación de «Publicar/Completado».
 * «Ver publicación» abre el detalle de `route.params.publicacionId`.
 */
export function PublicarCompletadoScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { estaAutenticado } = useAuthState();

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        estaAutenticado={estaAutenticado}
        onLogin={() => navigation.navigate("Login")}
        onExplorar={() => navigation.navigate("Explorar")}
        onBuscar={(q) => navigation.navigate("Explorar", { q })}
        onPerfil={() => navigation.navigate("Perfil")}
        onVender={() => navigation.navigate("PublicarPaso1")}
      />

      <View
        style={[
          styles.contenido,
          { paddingBottom: Math.max(insets.bottom, spacing.xl) },
        ]}
      >
        <View style={styles.columna}>
          <Text style={styles.marca} accessibilityElementsHidden>
            ✓
          </Text>
          <Text
            style={styles.titulo}
            accessibilityRole="header"
            accessibilityLiveRegion="polite"
          >
            Su producto ha sido publicado con éxito
          </Text>

          <PrimaryButton
            title="Ver publicación"
            onPress={() =>
              navigation.navigate("PublicacionDetalle", {
                id: route.params.publicacionId,
              })
            }
          />

          <Pressable
            onPress={() => navigation.navigate("PublicarPaso1")}
            accessibilityRole="button"
            accessibilityLabel="Publicar otro artículo"
            style={styles.secundario}
          >
            <Text style={styles.secundarioTexto}>Publicar otro artículo</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenido: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  columna: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    alignItems: "stretch",
    gap: spacing.xl,
  },
  marca: {
    color: colors.success,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h1,
    textAlign: "center",
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
    textAlign: "center",
  },
  secundario: {
    minHeight: MIN_TOUCH,
    alignItems: "center",
    justifyContent: "center",
  },
  secundarioTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
