import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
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
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { OpcionesMultiples } from "../../../../components/OpcionesMultiples";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { SelectField } from "../../../../components/SelectField";
import { TextField } from "../../../../components/TextField";
import { TopNavBar } from "../../../../components/TopNavBar";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import {
  formatearLempiras,
  parsearMonto,
} from "../../../../core/format/moneda";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import { AvisoPlan } from "../../../plan/presentation/components/AvisoPlan";
import { borradorPublicacionStore } from "../../infrastructure/store/useBorradorPublicacionStore";
import { useDependenciasPublicar } from "../DependenciasPublicar";
import { PublicarStepper } from "../components/PublicarStepper";
import { usePublicarPaso3 } from "../hooks/usePublicarPaso3";
import {
  OPCIONES_MODALIDAD,
  OPCIONES_PAGO,
  OPCIONES_ENTREGA,
} from "../opcionesPaso3";

type Props = NativeStackScreenProps<AuthStackParamList, "PublicarPaso3">;

export function PublicarPaso3Screen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { estaAutenticado } = useAuthState();
  const { publicarArticulo, editarPublicacion } = useDependenciasPublicar();
  const vm = usePublicarPaso3(
    publicarArticulo,
    borradorPublicacionStore,
    editarPublicacion,
  );

  const montoPrecio = parsearMonto(vm.datos.precio);

  const alPublicar = async () => {
    const editando = vm.editando;
    const id = await vm.publicar();
    if (!id) return;
    if (editando) navigation.popTo("MisPublicaciones");
    else navigation.replace("PublicarCompletado", { publicacionId: id });
  };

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
        style={styles.teclado}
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
              {vm.editando ? "Editar publicación" : "Publicar artículo"}
            </Text>

            <PublicarStepper pasoActual={3} />

            {vm.avisosOtrosPasos.map((aviso) => (
              <View key={aviso.paso} style={styles.aviso}>
                <ErrorMessage message={aviso.mensajes.join(" ")} />
                <Pressable
                  onPress={() =>
                    navigation.popTo(
                      aviso.paso === 1 ? "PublicarPaso1" : "PublicarPaso2",
                    )
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`Ir al paso ${aviso.paso}`}
                  style={styles.avisoAccion}
                >
                  <Text style={styles.avisoAccionTexto}>
                    Ir al paso {aviso.paso}
                  </Text>
                </Pressable>
              </View>
            ))}

            <ErrorMessage message={vm.errorGeneral} />

            {vm.limitePlan ? (
              <AvisoPlan
                estado={null}
                variante="limite"
                onAhoraNo={() => navigation.navigate("MisPublicaciones")}
              />
            ) : (
              <View style={styles.tarjeta}>
                <SelectField
                  label="Modalidad"
                  placeholder="Seleccione la modalidad"
                  valorId={vm.datos.modalidad}
                  opciones={OPCIONES_MODALIDAD}
                  onSeleccionar={(id) => {
                    const opcion = OPCIONES_MODALIDAD.find((o) => o.id === id);
                    if (opcion) vm.cambiar("modalidad", opcion.id);
                  }}
                  onCerrar={() => vm.marcarTocado("modalidad")}
                  error={vm.errores.modalidad}
                />

                {vm.mostrarPrecio ? (
                  <TextField
                    label="Precio"
                    prefix="L"
                    placeholder="Ej: 3500.00"
                    keyboardType="decimal-pad"
                    value={vm.datos.precio}
                    onChangeText={(t) => vm.cambiar("precio", t)}
                    onBlur={() => vm.marcarTocado("precio")}
                    error={vm.errores.precio}
                    hint={
                      montoPrecio !== null && montoPrecio > 0
                        ? `Se mostrará como ${formatearLempiras(montoPrecio)}`
                        : undefined
                    }
                  />
                ) : null}

                {vm.mostrarPagos ? (
                  <OpcionesMultiples
                    label="Pagos que acepta"
                    opciones={OPCIONES_PAGO}
                    seleccionadas={vm.datos.metodosPago}
                    onAlternar={vm.alternarMetodoPago}
                    error={vm.errores.metodosPago}
                  />
                ) : null}

                <OpcionesMultiples
                  label="Entrega"
                  opciones={OPCIONES_ENTREGA}
                  seleccionadas={vm.datos.tipoEntrega}
                  onAlternar={vm.alternarTipoEntrega}
                  error={vm.errores.tipoEntrega}
                />

                <TextField
                  label="Ciudad"
                  placeholder="Ej: Tegucigalpa"
                  value={vm.datos.ciudad}
                  onChangeText={(t) => vm.cambiar("ciudad", t)}
                  onBlur={() => vm.marcarTocado("ciudad")}
                  error={vm.errores.ciudad}
                />

                {vm.mostrarCostoEnvio ? (
                  <TextField
                    label="Costo del envío"
                    prefix="L"
                    placeholder="Ej: 150.00"
                    keyboardType="decimal-pad"
                    value={vm.datos.costoEnvio}
                    onChangeText={(t) => vm.cambiar("costoEnvio", t)}
                    onBlur={() => vm.marcarTocado("costoEnvio")}
                    error={vm.errores.costoEnvio}
                  />
                ) : null}

                <TextField
                  label="Descripción"
                  placeholder="Ej: Impecables condiciones, dudas preguntar"
                  multiline
                  maxLength={vm.maxDescripcion}
                  value={vm.datos.descripcion}
                  onChangeText={(t) => vm.cambiar("descripcion", t)}
                  onBlur={() => vm.marcarTocado("descripcion")}
                  error={vm.errores.descripcion}
                  hint={`${vm.caracteresDescripcion}/${vm.maxDescripcion} caracteres`}
                />

                <View style={styles.accion}>
                  <PrimaryButton
                    title={vm.editando ? "Guardar cambios" : "Publicar"}
                    loadingLabel={
                      vm.editando
                        ? "Guardando los cambios"
                        : "Publicando su anuncio"
                    }
                    loading={vm.enviando}
                    disabled={!vm.esValido || vm.enviando}
                    onPress={alPublicar}
                  />
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  teclado: { flex: 1 },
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
  aviso: {
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderColor: colors.error,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  avisoAccion: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
  },
  avisoAccionTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.body,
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
  accion: { marginTop: spacing.xs },
});
