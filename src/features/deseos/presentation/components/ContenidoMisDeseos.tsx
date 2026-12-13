import React from "react";
import { StyleSheet, View } from "react-native";
import { Esqueleto } from "../../../../components/Esqueleto";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { spacing } from "../../../../theme/tokens";
import type { Deseo } from "../../domain/entities/Deseo";
import {
  mensajeDeFallo,
  type DeseosFallo,
} from "../../domain/errors/DeseosFallo";
import { TarjetaDeseo } from "./TarjetaDeseo";

interface Props {
  items: Deseo[];
  cargando: boolean;
  error: DeseosFallo | null;
  quitando: Record<string, true>;
  errores: Record<string, string>;
  onAbrir: (publicacionId: string) => void;
  onQuitar: (deseo: Deseo) => void;
  onExplorar: () => void;
  onReintentar: () => void;
}

/** Cuerpo de «Mis deseos»: cargando, error, vacío o tarjetas. */
export function ContenidoMisDeseos({
  items,
  cargando,
  error,
  quitando,
  errores,
  onAbrir,
  onQuitar,
  onExplorar,
  onReintentar,
}: Props) {
  if (cargando) {
    return (
      <View
        style={styles.lista}
        accessibilityRole="progressbar"
        accessibilityLabel="Cargando su lista de deseos"
      >
        <Esqueleto alto={130} />
        <Esqueleto alto={130} />
        <Esqueleto alto={130} />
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
  if (items.length === 0) {
    return (
      <EstadoVacio
        icono="♡"
        titulo="Aún no tiene anuncios guardados"
        mensaje="Toque el corazón de un anuncio para guardarlo aquí."
        accion={{ texto: "Explorar anuncios", onPress: onExplorar }}
      />
    );
  }
  return (
    <View style={styles.lista}>
      {items.map((deseo) => (
        <TarjetaDeseo
          key={deseo.publicacionId}
          deseo={deseo}
          quitando={quitando[deseo.publicacionId] === true}
          error={errores[deseo.publicacionId]}
          onAbrir={onAbrir}
          onQuitar={onQuitar}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ lista: { gap: spacing.md } });
