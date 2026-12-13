import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { VerMas } from "../../../../components/VerMas";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
import type { AuthStackParamList } from "../../../../navigation/types";
import { colors, fontSizes, fonts, spacing } from "../../../../theme/tokens";
import { ContenidoMisDeseos } from "../components/ContenidoMisDeseos";
import { useDependenciasDeseos } from "../DependenciasDeseos";
import { useMisDeseos } from "../hooks/useMisDeseos";

type Props = NativeStackScreenProps<AuthStackParamList, "MisDeseos">;

/** Mis deseos: anuncios guardados en la cuenta. */
export function MisDeseosScreen({ navigation }: Props) {
  const casos = useDependenciasDeseos();
  const vm = useMisDeseos(casos);

  useEffect(() => {
    if (vm.sesionExpirada) navigation.replace("Login");
  }, [vm.sesionExpirada, navigation]);

  return (
    <MarcoPrincipal pestana="perfil">
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.columna}>
          <Text style={styles.titulo} accessibilityRole="header">
            Mis deseos
          </Text>
          <ContenidoMisDeseos
            items={vm.items}
            cargando={vm.cargando}
            error={vm.error}
            quitando={vm.quitando}
            errores={vm.errores}
            onAbrir={(id) => navigation.navigate("DetallePublicacion", { id })}
            onQuitar={vm.quitar}
            onExplorar={() => navigation.navigate("Explorar")}
            onReintentar={vm.recargar}
          />
          {!vm.cargando && !vm.error && vm.hayMas ? (
            <VerMas
              cargando={vm.cargandoMas}
              error={vm.errorMas}
              onPress={vm.cargarMas}
            />
          ) : null}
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
