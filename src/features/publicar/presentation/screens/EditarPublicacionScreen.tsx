import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { Esqueleto } from "../../../../components/Esqueleto";
import type { AuthStackParamList } from "../../../../navigation/types";
import { colors, spacing } from "../../../../theme/tokens";
import type { PublicarFallo } from "../../domain/errors/PublicarFallo";
import { borradorPublicacionStore } from "../../infrastructure/store/useBorradorPublicacionStore";
import { useDependenciasPublicar } from "../DependenciasPublicar";

type Props = NativeStackScreenProps<AuthStackParamList, "EditarPublicacion">;

function textoDeError(fallo: PublicarFallo): string {
  switch (fallo.tipo) {
    case "red":
      return "Sin conexión con el servidor. Revise su internet e intente de nuevo.";
    case "sesion":
      return "Su sesión expiró. Inicie sesión de nuevo.";
    case "noEncontrada":
      return "Este anuncio ya no existe.";
    case "sinPermiso":
    case "servidor":
    case "conflicto":
    case "limite":
    case "catalogo":
      return fallo.mensaje;
    case "validacion":
      return "No se pudo cargar el anuncio.";
  }
}

/**
 * Carga el anuncio, llena el borrador y abre el Paso 1 del flujo de publicar
 * en modo edición (los mismos 3 pasos).
 */
export function EditarPublicacionScreen({ navigation, route }: Props) {
  const { obtenerParaEditar } = useDependenciasPublicar();
  const { id } = route.params;
  const [fallo, setFallo] = useState<PublicarFallo | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activa = true;
    void obtenerParaEditar.ejecutar(id).then((resultado) => {
      if (!activa) return;
      if (!resultado.ok) {
        if (resultado.error.tipo === "sesion") navigation.replace("Login");
        else setFallo(resultado.error);
        return;
      }
      borradorPublicacionStore
        .getState()
        .iniciarEdicion(resultado.value.edicion, resultado.value.borrador);
      navigation.replace("PublicarPaso1");
    });
    return () => {
      activa = false;
    };
  }, [id, intento, navigation, obtenerParaEditar]);

  const reintentar = useCallback(() => {
    setFallo(null);
    setIntento((n) => n + 1);
  }, []);

  return (
    <View style={styles.pantalla}>
      {fallo ? (
        <EstadoVacio
          icono="⚠️"
          titulo={textoDeError(fallo)}
          accion={{ texto: "Reintentar", onPress: reintentar }}
        />
      ) : (
        <View
          style={styles.cargando}
          accessibilityRole="progressbar"
          accessibilityLabel="Cargando su anuncio"
        >
          <Esqueleto alto={48} />
          <Esqueleto alto={160} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
  },
  cargando: { padding: spacing.lg, gap: spacing.md },
});
