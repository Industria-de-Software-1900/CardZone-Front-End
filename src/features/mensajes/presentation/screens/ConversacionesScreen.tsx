import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
import type { AuthStackParamList } from "../../../../navigation/types";
import { colors, fontSizes, fonts, spacing } from "../../../../theme/tokens";
import { ContenidoConversaciones } from "../components/ContenidoConversaciones";
import { useDependenciasMensajes } from "../DependenciasMensajes";
import { useConversaciones } from "../hooks/useConversaciones";

type Props = NativeStackScreenProps<AuthStackParamList, "Conversaciones">;

/** Lista de conversaciones del usuario (Figma 09-Mensajes). */
export function ConversacionesScreen({ navigation }: Props) {
  const { listar, conexion } = useDependenciasMensajes();
  const vm = useConversaciones(listar, conexion);

  return (
    <MarcoPrincipal pestana="perfil">
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.columna}>
          <Text style={styles.titulo} accessibilityRole="header">
            Mensajes
          </Text>
          <ContenidoConversaciones
            cargando={vm.cargando}
            items={vm.datos}
            error={vm.error}
            ahora={new Date()}
            onAbrir={(conversacionId) =>
              navigation.navigate("Chat", { conversacionId })
            }
            onReintentar={vm.recargar}
            onExplorar={() => navigation.navigate("Explorar")}
          />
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
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
});
