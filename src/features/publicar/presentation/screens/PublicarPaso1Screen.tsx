import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TopNavBar } from "../../../../components/TopNavBar";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import { useRequiereVerificacion } from "../../../auth/presentation/hooks/usarGuardVerificacion";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import type { CategoriaArticulo } from "../../domain/entities/CatalogosPublicacion";
import { AvisoPlan } from "../../../plan/presentation/components/AvisoPlan";
import { useDependenciasPlan } from "../../../plan/presentation/DependenciasPlan";
import { useEstadoPlan } from "../../../plan/presentation/hooks/useEstadoPlan";
import { limiteAlcanzado } from "../../../plan/domain/services/limitePlan";
import { borradorPublicacionStore } from "../../infrastructure/store/useBorradorPublicacionStore";
import { useDependenciasPublicar } from "../DependenciasPublicar";
import { FormularioCartaPaso1 } from "../components/FormularioCartaPaso1";
import { FormularioVideojuegoPaso1 } from "../components/FormularioVideojuegoPaso1";
import { PublicarStepper } from "../components/PublicarStepper";
import { useCatalogosPublicacion } from "../hooks/useCatalogosPublicacion";
import { usePublicarPaso1 } from "../hooks/usePublicarPaso1";

type Props = NativeStackScreenProps<AuthStackParamList, "PublicarPaso1">;

const TABS_CATEGORIA: readonly { id: CategoriaArticulo; etiqueta: string }[] = [
  { id: "carta", etiqueta: "Carta" },
  { id: "videojuego", etiqueta: "Videojuego" },
];

export function PublicarPaso1Screen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { estaAutenticado } = useAuthState();
  useRequiereVerificacion(navigation, "publicar");
  const { obtenerCatalogos } = useDependenciasPublicar();

  const {
    catalogos,
    cargando: cargandoCatalogos,
    error: errorCatalogos,
    recargar: recargarCatalogos,
  } = useCatalogosPublicacion(obtenerCatalogos);

  const { obtenerEstadoPlan } = useDependenciasPlan();
  const { datos: plan } = useEstadoPlan(obtenerEstadoPlan);

  const {
    editando,
    categoria,
    carta,
    videojuego,
    errores,
    esValido,
    seleccionarCategoria,
    cambiarCarta,
    cambiarVideojuego,
    marcarTocado,
  } = usePublicarPaso1();

  // Al salir del Paso 1 sin guardar, no se arrastra la edición a un anuncio nuevo.
  useEffect(
    () =>
      navigation.addListener("beforeRemove", () => {
        if (borradorPublicacionStore.getState().edicion !== null) {
          borradorPublicacionStore.getState().reiniciar();
        }
      }),
    [navigation],
  );

  // Al editar no se crea un anuncio nuevo, así que el límite no aplica.
  const bloqueado = !editando && plan !== null && limiteAlcanzado(plan);

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        estaAutenticado={estaAutenticado}
        onLogin={() => navigation.navigate("Login")}
        onExplorar={() => navigation.navigate("Explorar")}
        onBuscar={(q) => navigation.navigate("Busqueda", { q })}
        onPerfil={() => navigation.navigate("Perfil")}
        onVender={() => {}}
      />

      <KeyboardAvoidingView
        style={styles.tecladoContenedor}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.md },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.columna}>
            <Text style={styles.titulo} accessibilityRole="header">
              {editando ? "Editar publicación" : "Publicar artículo"}
            </Text>

            {bloqueado ? (
              <AvisoPlan
                estado={plan}
                variante="limite"
                onAhoraNo={() => navigation.navigate("MisPublicaciones")}
              />
            ) : (
              <>
                <PublicarStepper pasoActual={1} />

                {!editando && plan ? (
                  <AvisoPlan estado={plan} variante="info" />
                ) : null}

                {/* Tabs Carta / Videojuego */}
                <View style={styles.tabsFila} accessibilityRole="tablist">
                  {TABS_CATEGORIA.map((tab) => {
                    const activa = categoria === tab.id;
                    return (
                      <Pressable
                        key={tab.id}
                        onPress={() => seleccionarCategoria(tab.id)}
                        disabled={editando}
                        accessibilityRole="tab"
                        accessibilityState={{
                          selected: activa,
                          disabled: editando,
                        }}
                        style={[
                          styles.tabBoton,
                          activa && styles.tabActiva,
                          editando && !activa && styles.tabBloqueada,
                        ]}
                      >
                        <Text
                          style={[
                            styles.tabTexto,
                            activa && styles.tabTextoActivo,
                          ]}
                        >
                          {tab.etiqueta}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {errorCatalogos ? (
                  <View style={styles.avisoRespaldo}>
                    <Text style={styles.avisoTexto}>{errorCatalogos}</Text>
                    <Pressable
                      onPress={recargarCatalogos}
                      accessibilityRole="button"
                    >
                      <Text style={styles.avisoReintentar}>Reintentar</Text>
                    </Pressable>
                  </View>
                ) : null}

                {/* Formulario dinámico según la categoría elegida */}
                <View style={styles.tarjeta}>
                  {categoria === "carta" ? (
                    <FormularioCartaPaso1
                      datos={carta}
                      catalogos={catalogos}
                      cargandoCatalogos={cargandoCatalogos}
                      errores={errores}
                      onCambiar={cambiarCarta}
                      onTocar={marcarTocado}
                    />
                  ) : (
                    <FormularioVideojuegoPaso1
                      datos={videojuego}
                      catalogos={catalogos}
                      cargandoCatalogos={cargandoCatalogos}
                      errores={errores}
                      onCambiar={cambiarVideojuego}
                      onTocar={marcarTocado}
                    />
                  )}

                  <View style={styles.accion}>
                    <PrimaryButton
                      title="Siguiente"
                      disabled={!esValido}
                      onPress={() => navigation.navigate("PublicarPaso2")}
                    />
                  </View>
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tecladoContenedor: {
    flex: 1,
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
  tabsFila: {
    flexDirection: "row",
    gap: spacing.md,
  },
  tabBoton: {
    flex: 1,
    minHeight: MIN_TOUCH,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  tabBloqueada: { opacity: 0.5 },
  tabActiva: {
    borderColor: colors.primary,
    borderWidth: 1.5,
    backgroundColor: "rgba(7, 153, 245, 0.1)",
  },
  tabTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  tabTextoActivo: {
    color: colors.text,
    fontFamily: fonts.button,
  },
  avisoRespaldo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderColor: colors.condition,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  avisoTexto: {
    flex: 1,
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
  avisoReintentar: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.bodySmall,
  },
  tarjeta: {
    width: "100%",
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.xl,
  },
  accion: {
    marginTop: spacing.xs,
  },
});
