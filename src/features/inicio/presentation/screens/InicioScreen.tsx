import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BarraInferior } from "../../../../components/BarraInferior";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TopNavBar } from "../../../../components/TopNavBar";
import { useEsMovil } from "../../../../components/useEsMovil";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import { navegarDesdeBarraInferior } from "../../../../navigation/useNavegacionInferior";
import type { AuthStackParamList } from "../../../../navigation/types";
import { colors, fontSizes, fonts, spacing } from "../../../../theme/tokens";
import { CarruselSeccion } from "../components/CarruselSeccion";
import { EsqueletoPortada } from "../components/EsqueletoPortada";
import { useDependenciasInicio } from "../DependenciasInicio";
import { usePortada } from "../hooks/usePortada";

type Props = NativeStackScreenProps<AuthStackParamList, "Inicio">;

/**
 * Portada: barra de búsqueda arriba (lleva a Explorar), carruseles por categoría con los
 * anuncios más recientes y «Ver todo» hacia los resultados de esa categoría.
 * En móvil lleva barra inferior; en web, el encabezado.
 */
export function InicioScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const esMovil = useEsMovil();
  const { estaAutenticado } = useAuthState();
  const { obtenerPortada } = useDependenciasInicio();
  const portada = usePortada(obtenerPortada);

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        estaAutenticado={estaAutenticado}
        onBuscar={(q) => navigation.navigate("Explorar", { q })}
        onLogin={() => navigation.navigate("Login")}
        onExplorar={() => navigation.navigate("Explorar")}
        onPerfil={() => navigation.navigate("Perfil")}
        onVender={() => navigation.navigate("PublicarPaso1")}
      />

      <ScrollView
        contentContainerStyle={[
          styles.contenido,
          { paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.md },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {portada.cargando ? (
          <EsqueletoPortada />
        ) : portada.error ? (
          <View style={styles.estado}>
            <ErrorMessage message={portada.error} />
            <PrimaryButton title="Reintentar" onPress={portada.reintentar} />
          </View>
        ) : portada.vacia ? (
          <View style={styles.estado}>
            <Text style={styles.vacioTitulo} accessibilityRole="header">
              Aún no hay anuncios
            </Text>
            <Text style={styles.vacioTexto}>
              Sea el primero en publicar una carta o un videojuego.
            </Text>
            <PrimaryButton
              title="Vender"
              onPress={() =>
                navigation.navigate(estaAutenticado ? "PublicarPaso1" : "Login")
              }
            />
          </View>
        ) : (
          portada.secciones.map((seccion) => (
            <CarruselSeccion
              key={seccion.categoria.id}
              seccion={seccion}
              onVerTodo={(id) =>
                navigation.navigate("Explorar", { categoria: String(id) })
              }
              onAbrirAnuncio={(id) =>
                navigation.navigate("PublicacionDetalle", { id })
              }
              onReintentar={portada.reintentar}
            />
          ))
        )}
      </ScrollView>

      {esMovil ? (
        <BarraInferior
          activa="inicio"
          onSeleccionar={(p) =>
            navegarDesdeBarraInferior(navigation, estaAutenticado, p)
          }
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenido: {
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.xxl,
  },
  estado: { gap: spacing.lg, paddingVertical: spacing.lg },
  vacioTitulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  vacioTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
});
