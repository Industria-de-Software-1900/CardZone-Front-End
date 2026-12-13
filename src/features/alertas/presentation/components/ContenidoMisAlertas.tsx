import React from "react";
import { StyleSheet, View } from "react-native";
import { Esqueleto } from "../../../../components/Esqueleto";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { spacing } from "../../../../theme/tokens";
import type { AlertaBusqueda } from "../../domain/entities/Alerta";
import {
  mensajeDeFallo,
  type AlertasFallo,
} from "../../domain/errors/AlertasFallo";
import { TarjetaAlerta } from "./TarjetaAlerta";

interface Props {
  alertas: AlertaBusqueda[];
  cargando: boolean;
  error: AlertasFallo | null;
  enCurso: Record<string, true>;
  errores: Record<string, string>;
  nombreDeCategoria: (codigo: string) => string | undefined;
  onAlternar: (alerta: AlertaBusqueda) => void;
  onEliminar: (alerta: AlertaBusqueda) => void;
  onReintentar: () => void;
}

/** Cuerpo de «Mis alertas»: cargando, error, vacío o tarjetas. */
export function ContenidoMisAlertas({
  alertas,
  cargando,
  error,
  enCurso,
  errores,
  nombreDeCategoria,
  onAlternar,
  onEliminar,
  onReintentar,
}: Props) {
  if (cargando) {
    return (
      <View
        style={styles.lista}
        accessibilityRole="progressbar"
        accessibilityLabel="Cargando sus alertas"
      >
        <Esqueleto alto={110} />
        <Esqueleto alto={110} />
      </View>
    );
  }
  if (error) {
    return (
      <EstadoVacio
        icono="⚠️"
        titulo={mensajeDeFallo(error)}
        accion={{ texto: "Reintentar", onPress: onReintentar }}
      />
    );
  }
  if (alertas.length === 0) {
    return (
      <EstadoVacio
        icono="🔔"
        titulo="Aún no tiene alertas"
        mensaje="Cree una alerta y le avisaremos cuando se publique un anuncio que coincida."
      />
    );
  }
  return (
    <View style={styles.lista}>
      {alertas.map((alerta) => (
        <TarjetaAlerta
          key={alerta.id}
          alerta={alerta}
          nombreCategoria={
            alerta.categoria ? nombreDeCategoria(alerta.categoria) : undefined
          }
          enCurso={enCurso[alerta.id] === true}
          error={errores[alerta.id]}
          onAlternar={onAlternar}
          onEliminar={onEliminar}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ lista: { gap: spacing.md } });
