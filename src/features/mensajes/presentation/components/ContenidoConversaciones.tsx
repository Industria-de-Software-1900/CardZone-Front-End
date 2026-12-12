import React from "react";
import { StyleSheet, View } from "react-native";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { Esqueleto } from "../../../../components/Esqueleto";
import { radius, spacing } from "../../../../theme/tokens";
import type { ResumenConversacion } from "../../domain/entities/Conversacion";
import type { MensajesFallo } from "../../domain/errors/MensajesFallo";
import { FilaConversacion } from "./FilaConversacion";

interface Props {
  cargando: boolean;
  items: ResumenConversacion[] | null;
  error: MensajesFallo | null;
  ahora: Date;
  onAbrir: (id: string) => void;
  onReintentar: () => void;
  onExplorar: () => void;
}

/** Los cuatro estados de la lista: cargando, error, vacía y con conversaciones. */
export function ContenidoConversaciones({
  cargando,
  items,
  error,
  ahora,
  onAbrir,
  onReintentar,
  onExplorar,
}: Props) {
  if (cargando) {
    return (
      <View style={styles.lista} accessibilityLabel="Cargando conversaciones">
        {[0, 1, 2].map((i) => (
          <Esqueleto key={i} alto={76} estilo={styles.esqueleto} />
        ))}
      </View>
    );
  }
  if (error || items === null) {
    return (
      <EstadoVacio
        icono="⚠️"
        titulo="No se pudieron cargar sus mensajes"
        mensaje="Revise su conexión e intente de nuevo."
        accion={{ texto: "Reintentar", onPress: onReintentar }}
      />
    );
  }
  if (items.length === 0) {
    return (
      <EstadoVacio
        icono="💬"
        titulo="Aún no tiene conversaciones"
        mensaje="Escriba a un vendedor desde el detalle de un anuncio y la conversación aparecerá aquí."
        accion={{ texto: "Explorar anuncios", onPress: onExplorar }}
      />
    );
  }
  return (
    <View style={styles.lista}>
      {items.map((c) => (
        <FilaConversacion
          key={c.id}
          conversacion={c}
          ahora={ahora}
          onAbrir={onAbrir}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  lista: { gap: spacing.md },
  esqueleto: { borderRadius: radius.lg },
});
