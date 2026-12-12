import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Esqueleto } from "../../../../components/Esqueleto";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { formatearLempiras } from "../../../../core/format/moneda";
import { colors, fontSizes, fonts, spacing } from "../../../../theme/tokens";
import type { ResumenVendedor } from "../../domain/entities/ResumenVendedor";
import type { ResumenFallo } from "../../domain/errors/ResumenFallo";
import {
  accionesVisibles,
  etiquetaAccion,
} from "../../domain/services/accionesPendientes";
import { FilaNavegacion } from "./FilaNavegacion";
import { TarjetaResumen } from "./TarjetaResumen";

interface Props {
  cargando: boolean;
  datos: ResumenVendedor | null;
  error: ResumenFallo | null;
  /** Dos tarjetas lado a lado (pantallas anchas). */
  lado: boolean;
  onAbrir: (titulo: string) => void;
  onReintentar: () => void;
}

const textoDeError = (error: ResumenFallo | null): string =>
  error?.tipo === "red"
    ? "Sin conexión con el servidor. Revise su internet e intente de nuevo."
    : "No pudimos cargar su panel.";

const plural = (n: number, singular: string, varios: string) =>
  `${n} ${n === 1 ? singular : varios}`;

/**
 * Contenido del panel del vendedor. «Trades del mes» y «Retirar ganancias»
 * no se muestran hasta la fase 2.
 */
export function ContenidoPanel({
  cargando,
  datos,
  error,
  lado,
  onAbrir,
  onReintentar,
}: Props) {
  if (cargando) {
    return (
      <View
        style={styles.bloque}
        accessibilityRole="progressbar"
        accessibilityLabel="Cargando su panel"
      >
        <View style={[styles.tarjetas, lado && styles.tarjetasLado]}>
          <Esqueleto alto={110} />
          <Esqueleto alto={110} />
        </View>
        <Esqueleto alto={48} />
        <Esqueleto alto={48} />
      </View>
    );
  }

  if (!datos) {
    return (
      <EstadoVacio
        icono="⚠️"
        titulo={textoDeError(error)}
        accion={{ texto: "Reintentar", onPress: onReintentar }}
      />
    );
  }

  const pendientes = accionesVisibles(datos.acciones);
  return (
    <>
      <View style={[styles.tarjetas, lado && styles.tarjetasLado]}>
        <TarjetaResumen
          titulo="Ventas del mes"
          monto={formatearLempiras(datos.ventasMes.monto)}
          detalle={plural(datos.ventasMes.cantidad, "venta", "ventas")}
        />
        <TarjetaResumen
          titulo="Por cobrar"
          monto={formatearLempiras(datos.porCobrar.monto)}
          detalle={plural(datos.porCobrar.cantidad, "pedido", "pedidos")}
        />
      </View>

      <View style={styles.bloque}>
        <Text style={styles.subtitulo} accessibilityRole="header">
          Acciones pendientes
        </Text>
        {pendientes.length === 0 ? (
          <Text style={styles.texto}>No tiene acciones pendientes.</Text>
        ) : (
          pendientes.map((accion) => (
            <FilaNavegacion
              key={accion.tipo}
              titulo={etiquetaAccion(accion.tipo)}
              cantidad={accion.cantidad}
              onPress={() => onAbrir(etiquetaAccion(accion.tipo))}
            />
          ))
        )}
      </View>

      <View style={styles.bloque}>
        <Text style={styles.subtitulo} accessibilityRole="header">
          Accesos
        </Text>
        <FilaNavegacion
          titulo="Mis publicaciones"
          onPress={() => onAbrir("Mis publicaciones")}
        />
        <FilaNavegacion titulo="Ventas" onPress={() => onAbrir("Ventas")} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  tarjetas: { gap: spacing.md },
  tarjetasLado: { flexDirection: "row" },
  bloque: { gap: spacing.sm },
  subtitulo: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  texto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
});
