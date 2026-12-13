import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Esqueleto } from "../../../../components/Esqueleto";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
import type { AuthStackParamList } from "../../../../navigation/types";
import { colors, fontSizes, fonts, spacing } from "../../../../theme/tokens";
import { mensajeDeFallo } from "../../domain/errors/AlertasFallo";
import { formularioInicialDeAlerta } from "../../domain/services/formularioInicialDeAlerta";
import { FormularioNuevaAlerta } from "../components/FormularioNuevaAlerta";
import { useDependenciasAlertas } from "../DependenciasAlertas";

type Props = NativeStackScreenProps<AuthStackParamList, "NuevaAlerta">;

/** Nueva alerta; puede llegar precargada con los filtros de una búsqueda. */
export function NuevaAlertaScreen({ navigation, route }: Props) {
  const { obtenerOpciones } = useDependenciasAlertas();
  const opciones = useConsulta(
    useCallback(() => obtenerOpciones.ejecutar(), [obtenerOpciones]),
  );
  const inicial = useMemo(
    () => formularioInicialDeAlerta(route.params, opciones.datos),
    [route.params, opciones.datos],
  );
  const volver = useCallback(
    () => navigation.popTo("MisAlertas"),
    [navigation],
  );
  const irALogin = useCallback(() => navigation.replace("Login"), [navigation]);

  return (
    <MarcoPrincipal pestana="perfil">
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.columna}>
          <Text style={styles.titulo} accessibilityRole="header">
            Nueva alerta
          </Text>
          {opciones.cargando ? (
            <View
              style={styles.cargando}
              accessibilityRole="progressbar"
              accessibilityLabel="Cargando el formulario"
            >
              <Esqueleto alto={52} />
              <Esqueleto alto={52} />
              <Esqueleto alto={52} />
            </View>
          ) : opciones.datos ? (
            <FormularioNuevaAlerta
              opciones={opciones.datos}
              inicial={inicial}
              onCreada={volver}
              onSesionExpirada={irALogin}
            />
          ) : (
            <EstadoVacio
              icono="⚠️"
              titulo={
                opciones.error
                  ? mensajeDeFallo(opciones.error)
                  : "No pudimos cargar el formulario."
              }
              accion={{ texto: "Reintentar", onPress: opciones.recargar }}
            />
          )}
        </View>
      </ScrollView>
    </MarcoPrincipal>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: spacing.lg, paddingBottom: spacing.xxl },
  columna: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  cargando: { gap: spacing.md },
});
