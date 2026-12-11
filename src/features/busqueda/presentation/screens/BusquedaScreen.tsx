import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TopNavBar } from "../../../../components/TopNavBar";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import { useDependenciasBusqueda } from "../DependenciasBusqueda";
import { TarjetaResultado } from "../components/TarjetaResultado";
import { useBusqueda } from "../hooks/useBusqueda";

type Props = NativeStackScreenProps<AuthStackParamList, "Busqueda">;

const ANCHO_DOS_COLUMNAS = 900;
const ESQUELETOS = [0, 1, 2];

export function BusquedaScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { estaAutenticado } = useAuthState();
  const { buscarPublicaciones } = useDependenciasBusqueda();
  const vm = useBusqueda(buscarPublicaciones, route.params.q);
  const columnas = width >= ANCHO_DOS_COLUMNAS ? 2 : 1;

  const encabezado = (
    <Text style={styles.resumen} accessibilityLiveRegion="polite">
      {vm.consulta === ""
        ? "Publicaciones recientes"
        : `${vm.total} ${vm.total === 1 ? "resultado" : "resultados"} para «${vm.consulta}»`}
    </Text>
  );

  const pie = vm.cargandoMas ? (
    <ActivityIndicator color={colors.primary} />
  ) : vm.hayMas ? (
    <Pressable
      onPress={vm.cargarMas}
      accessibilityRole="button"
      accessibilityLabel="Cargar más resultados"
      style={styles.cargarMas}
    >
      <Text style={styles.cargarMasTexto}>Cargar más</Text>
    </Pressable>
  ) : null;

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        estaAutenticado={estaAutenticado}
        valorInicialBusqueda={route.params.q}
        onCambiarBusqueda={vm.cambiarTexto}
        onBuscar={vm.buscarAhora}
        onLogin={() => navigation.navigate("Login")}
        onExplorar={() => navigation.navigate("Explorar")}
        onPerfil={() => navigation.navigate("Perfil")}
        onVender={() => navigation.navigate("PublicarPaso1")}
      />

      {vm.cargando ? (
        <View
          style={styles.contenido}
          accessibilityLabel="Buscando publicaciones"
          accessibilityRole="progressbar"
        >
          {ESQUELETOS.map((n) => (
            <View key={n} style={styles.esqueleto} />
          ))}
        </View>
      ) : vm.error ? (
        <View style={styles.contenido}>
          <ErrorMessage message={vm.error} />
          <PrimaryButton title="Reintentar" onPress={vm.reintentar} />
        </View>
      ) : vm.items.length === 0 ? (
        <View style={styles.contenido}>
          <Text style={styles.vacioTitulo} accessibilityRole="header">
            {vm.consulta === ""
              ? "Aún no hay publicaciones"
              : `No encontramos resultados para «${vm.consulta}»`}
          </Text>
          <Text style={styles.vacioTexto}>
            Pruebe con otras palabras o revise la ortografía.
          </Text>
        </View>
      ) : (
        <FlatList
          key={columnas}
          data={vm.items}
          numColumns={columnas}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={encabezado}
          contentContainerStyle={[
            styles.lista,
            { paddingBottom: Math.max(insets.bottom, spacing.xl) },
          ]}
          columnWrapperStyle={columnas > 1 ? styles.columnas : undefined}
          renderItem={({ item }) => (
            <View style={styles.celda}>
              <TarjetaResultado resultado={item} />
            </View>
          )}
          ListFooterComponent={pie ?? undefined}
        />
      )}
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
  lista: {
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  columnas: { gap: spacing.md },
  celda: { flex: 1 },
  resumen: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
    marginBottom: spacing.sm,
  },
  esqueleto: {
    height: 128,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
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
  cargarMas: {
    minHeight: MIN_TOUCH,
    alignItems: "center",
    justifyContent: "center",
  },
  cargarMasTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
