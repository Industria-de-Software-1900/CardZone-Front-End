import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
import type { AuthStackParamList } from "../../../../navigation/types";
import { colors, fontSizes, fonts, spacing } from "../../../../theme/tokens";
import { ContenidoPanel } from "../components/ContenidoPanel";
import { useDependenciasVendedor } from "../DependenciasVendedor";
import { usePanelVendedor } from "../hooks/usePanelVendedor";

type Props = NativeStackScreenProps<AuthStackParamList, "PanelVendedor">;

const ANCHO_DOS_COLUMNAS = 520;
const TITULO_MIS_PUBLICACIONES = "Mis publicaciones";

/** Panel del vendedor: ventas del mes, por cobrar, acciones pendientes y accesos. */
export function PanelVendedorScreen({ navigation }: Props) {
  const { obtenerResumen } = useDependenciasVendedor();
  const { width } = useWindowDimensions();
  const resumen = usePanelVendedor(obtenerResumen);

  useEffect(() => {
    if (resumen.error?.tipo === "noAutorizado") navigation.replace("Login");
  }, [resumen.error, navigation]);

  return (
    <MarcoPrincipal pestana="perfil">
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.columna}>
          <Text style={styles.titulo} accessibilityRole="header">
            Mi panel
          </Text>
          <ContenidoPanel
            cargando={resumen.cargando}
            datos={resumen.datos}
            error={resumen.error}
            lado={width >= ANCHO_DOS_COLUMNAS}
            onAbrir={(titulo) =>
              titulo === TITULO_MIS_PUBLICACIONES
                ? navigation.navigate("MisPublicaciones")
                : navigation.navigate("Proximamente", { titulo })
            }
            onReintentar={resumen.recargar}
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
    gap: spacing.xl,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
});
