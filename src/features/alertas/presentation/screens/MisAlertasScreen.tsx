import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { ConfirmarModal } from "../../../../components/ConfirmarModal";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
import type { AuthStackParamList } from "../../../../navigation/types";
import { colors, fontSizes, fonts, spacing } from "../../../../theme/tokens";
import { MAX_ALERTAS_ACTIVAS } from "../../domain/entities/Alerta";
import { ContenidoMisAlertas } from "../components/ContenidoMisAlertas";
import { useDependenciasAlertas } from "../DependenciasAlertas";
import { useMisAlertas } from "../hooks/useMisAlertas";

type Props = NativeStackScreenProps<AuthStackParamList, "MisAlertas">;

/** Mis alertas de búsqueda: lista, activar o pausar, eliminar y crear. */
export function MisAlertasScreen({ navigation }: Props) {
  const casos = useDependenciasAlertas();
  const vm = useMisAlertas(casos);
  const opciones = useConsulta(
    useCallback(
      () => casos.obtenerOpciones.ejecutar(),
      [casos.obtenerOpciones],
    ),
  );

  useEffect(() => {
    if (vm.sesionExpirada) navigation.replace("Login");
  }, [vm.sesionExpirada, navigation]);

  const nombreDeCategoria = (codigo: string) =>
    opciones.datos?.categorias.find((c) => c.codigo === codigo)?.nombre;

  return (
    <MarcoPrincipal pestana="perfil">
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.columna}>
          <Text style={styles.titulo} accessibilityRole="header">
            Mis alertas
          </Text>
          <Text style={styles.ayuda}>
            Le avisamos cuando se publique un anuncio que coincida.
            {vm.cargando || vm.error
              ? ""
              : ` ${vm.activas} de ${MAX_ALERTAS_ACTIVAS} activas.`}
          </Text>
          <PrimaryButton
            title="Nueva alerta"
            onPress={() => navigation.navigate("NuevaAlerta")}
          />
          <ContenidoMisAlertas
            alertas={vm.alertas}
            cargando={vm.cargando}
            error={vm.error}
            enCurso={vm.enCurso}
            errores={vm.errores}
            nombreDeCategoria={nombreDeCategoria}
            onAlternar={vm.alternar}
            onEliminar={vm.pedirEliminar}
            onReintentar={vm.recargar}
          />
        </View>
      </ScrollView>
      <ConfirmarModal
        visible={vm.porEliminar !== null}
        titulo="Eliminar alerta"
        mensaje="¿Desea eliminar esta alerta? Dejará de avisarle de nuevos anuncios."
        textoConfirmar="Eliminar"
        onConfirmar={vm.confirmarEliminar}
        onCancelar={vm.cancelarEliminar}
      />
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
  ayuda: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
});
