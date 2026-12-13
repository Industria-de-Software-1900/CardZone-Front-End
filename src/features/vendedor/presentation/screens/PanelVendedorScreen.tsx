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
import {
  destinoAccion,
  etiquetaAccion,
  TIPOS_ACCION,
} from "../../domain/services/accionesPendientes";
import { usePanelVendedor } from "../hooks/usePanelVendedor";

type Props = NativeStackScreenProps<AuthStackParamList, "PanelVendedor">;

const ANCHO_DOS_COLUMNAS = 520;
const TITULO_MIS_PUBLICACIONES = "Mis publicaciones";

const TITULO_VENTAS = "Ventas";

/** Cada acción pendiente abre su lista: ventas filtradas por estado u ofertas en el chat. */
const DESTINO_POR_TITULO = Object.fromEntries(
  TIPOS_ACCION.map((tipo) => [etiquetaAccion(tipo), destinoAccion(tipo)]),
);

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
            onAbrir={(titulo) => {
              const destino = DESTINO_POR_TITULO[titulo];
              if (titulo === TITULO_MIS_PUBLICACIONES) {
                navigation.navigate("MisPublicaciones");
              } else if (titulo === TITULO_VENTAS) {
                navigation.navigate("MisPedidos", { tipo: "ventas" });
              } else if (destino?.pantalla === "ventas") {
                navigation.navigate("MisPedidos", {
                  tipo: "ventas",
                  estado: destino.estado,
                });
              } else if (destino?.pantalla === "conversaciones") {
                navigation.navigate("Conversaciones");
              } else {
                navigation.navigate("Proximamente", { titulo });
              }
            }}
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
