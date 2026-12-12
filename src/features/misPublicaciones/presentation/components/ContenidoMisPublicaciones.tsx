import React from "react";
import { StyleSheet, View } from "react-native";
import { Esqueleto } from "../../../../components/Esqueleto";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { spacing } from "../../../../theme/tokens";
import type {
  FiltroEstado,
  MiPublicacion,
} from "../../domain/entities/MiPublicacion";
import {
  mensajeDeFallo,
  type MisPublicacionesFallo,
} from "../../domain/errors/MisPublicacionesFallo";
import { etiquetaFiltro } from "../../domain/services/estadoPublicacion";
import type { AccionPublicacion } from "../hooks/useMisPublicaciones";
import { TarjetaMiPublicacion } from "./TarjetaMiPublicacion";

interface Props {
  filtro: FiltroEstado;
  items: MiPublicacion[];
  cargando: boolean;
  error: MisPublicacionesFallo | null;
  enCurso: Record<string, AccionPublicacion>;
  errores: Record<string, string>;
  onAbrir: (id: string) => void;
  onEditar: (id: string) => void;
  onPausar: (publicacion: MiPublicacion) => void;
  onReactivar: (publicacion: MiPublicacion) => void;
  onEliminar: (publicacion: MiPublicacion) => void;
  onPublicar: () => void;
  onReintentar: () => void;
  /** Pie de cada tarjeta (lo arma la pantalla; p. ej. la verificación). */
  pieDe?: (publicacion: MiPublicacion) => React.ReactNode;
}

/** Cuerpo de la lista: cargando, error, vacío o tarjetas. */
export function ContenidoMisPublicaciones({
  filtro,
  items,
  cargando,
  error,
  enCurso,
  errores,
  onPublicar,
  onReintentar,
  pieDe,
  ...acciones
}: Props) {
  if (cargando) {
    return (
      <View
        style={styles.lista}
        accessibilityRole="progressbar"
        accessibilityLabel="Cargando sus publicaciones"
      >
        <Esqueleto alto={140} />
        <Esqueleto alto={140} />
        <Esqueleto alto={140} />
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
    return filtro === "Todas" ? (
      <EstadoVacio
        icono="📦"
        titulo="Aún no tiene anuncios"
        mensaje="Publique su primer artículo para empezar a vender."
        accion={{ texto: "Publicar artículo", onPress: onPublicar }}
      />
    ) : (
      <EstadoVacio
        icono="🔎"
        titulo={`No tiene anuncios en «${etiquetaFiltro(filtro)}»`}
        mensaje="Pruebe con otro estado o publique un artículo nuevo."
        accion={{ texto: "Publicar artículo", onPress: onPublicar }}
      />
    );
  }

  return (
    <View style={styles.lista}>
      {items.map((publicacion) => (
        <TarjetaMiPublicacion
          key={publicacion.id}
          publicacion={publicacion}
          accionEnCurso={enCurso[publicacion.id]}
          error={errores[publicacion.id]}
          pie={pieDe?.(publicacion)}
          {...acciones}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ lista: { gap: spacing.md } });
