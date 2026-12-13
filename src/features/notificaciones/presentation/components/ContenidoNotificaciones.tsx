import React from "react";
import { StyleSheet, View } from "react-native";
import { Esqueleto } from "../../../../components/Esqueleto";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { spacing } from "../../../../theme/tokens";
import type { Notificacion } from "../../domain/entities/Notificacion";
import {
  mensajeDeFallo,
  type NotificacionesFallo,
} from "../../domain/errors/NotificacionesFallo";
import { TarjetaNotificacion } from "./TarjetaNotificacion";

interface Props {
  items: Notificacion[];
  cargando: boolean;
  error: NotificacionesFallo | null;
  onAbrir: (notificacion: Notificacion) => void;
  onReintentar: () => void;
}

/** Cuerpo de «Notificaciones»: cargando, error, vacío o tarjetas. */
export function ContenidoNotificaciones({
  items,
  cargando,
  error,
  onAbrir,
  onReintentar,
}: Props) {
  if (cargando) {
    return (
      <View
        style={styles.lista}
        accessibilityRole="progressbar"
        accessibilityLabel="Cargando sus avisos"
      >
        <Esqueleto alto={88} />
        <Esqueleto alto={88} />
        <Esqueleto alto={88} />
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
        icono="🔔"
        titulo="No tiene avisos por ahora"
        mensaje="Aquí verá sus pedidos, ofertas, mensajes y alertas de búsqueda."
      />
    );
  }
  return (
    <View style={styles.lista}>
      {items.map((n) => (
        <TarjetaNotificacion key={n.id} notificacion={n} onAbrir={onAbrir} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ lista: { gap: spacing.md } });
