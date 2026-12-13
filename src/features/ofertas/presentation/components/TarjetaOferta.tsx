import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { formatearLempiras } from "../../../../core/format/moneda";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import { formatearHora } from "../../../mensajes/domain/services/conversacion";
import { formatearFechaPedido } from "../../../pedidos/domain/entities/Pedido";
import type { Oferta, RolOferta } from "../../domain/entities/Oferta";
import {
  accionesDeOferta,
  autorDelMontoActual,
  estadoVigente,
  etiquetaEstadoOferta,
  type TonoOferta,
} from "../../domain/services/turnoOferta";

export interface PropsTarjetaOferta {
  oferta: Oferta;
  miId: string | null;
  /** Nombre de la otra persona del chat. */
  nombreInterlocutor: string;
  ahora: Date;
  procesando: boolean;
  onAceptar: () => void;
  onRechazar: () => void;
  onContraofertar: () => void;
  onIrAlPago: (oferta: Oferta) => void;
}

/** "12 dic 2026, 6:30 p. m." (sin Intl, como el resto de la app). */
export function formatearVencimiento(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  return `${formatearFechaPedido(iso)}, ${formatearHora(fecha)}`;
}

/**
 * Tarjeta de una oferta dentro del chat (equivalente a `TarjetaOferta.razor` de Figma):
 * producto, precio publicado, monto en juego, estado y, solo para quien tiene el turno,
 * los botones Aceptar / Rechazar / Contraoferta.
 */
export function TarjetaOferta({
  oferta,
  miId,
  nombreInterlocutor,
  ahora,
  procesando,
  onAceptar,
  onRechazar,
  onContraofertar,
  onIrAlPago,
}: PropsTarjetaOferta) {
  const acciones = accionesDeOferta(oferta, miId, ahora);
  const estado = estadoVigente(oferta, ahora);
  const etiqueta = etiquetaEstadoOferta(estado);
  const nombreDe = (rol: RolOferta) =>
    rol === acciones.rol ? "Usted" : nombreInterlocutor;
  const autor = autorDelMontoActual(oferta);
  const esContraoferta = autor === "vendedor";
  const monto = formatearLempiras(oferta.montoActual);

  return (
    <View
      style={styles.tarjeta}
      accessibilityLabel={`Oferta de ${monto} por ${oferta.publicacion.titulo}, ${etiqueta.texto}`}
    >
      <View style={styles.cabecera}>
        <Text style={styles.tipo}>
          {esContraoferta ? "Contraoferta" : "Oferta"}
        </Text>
        <Insignia texto={etiqueta.texto} tono={etiqueta.tono} />
      </View>

      <Text style={styles.producto} numberOfLines={2}>
        {oferta.publicacion.titulo}
      </Text>

      <View style={styles.fila}>
        <Text style={styles.clave}>Precio publicado</Text>
        <Text style={styles.tachado}>
          {formatearLempiras(oferta.precioPublicado)}
        </Text>
      </View>
      <View style={styles.fila}>
        <Text style={styles.clave}>
          {esContraoferta ? "Contraoferta de" : "Ofrecido por"}{" "}
          {nombreDe(autor)}
        </Text>
        <Text style={styles.monto}>{monto}</Text>
      </View>

      <Pie
        oferta={oferta}
        estado={estado}
        puedeResponder={acciones.puedeResponder}
        puedeIrAlPago={acciones.puedeIrAlPago}
        esperandoA={acciones.esperandoA}
        nombreDe={nombreDe}
        procesando={procesando}
        onAceptar={onAceptar}
        onRechazar={onRechazar}
        onContraofertar={onContraofertar}
        onIrAlPago={onIrAlPago}
      />
    </View>
  );
}

function Pie({
  oferta,
  estado,
  puedeResponder,
  puedeIrAlPago,
  esperandoA,
  nombreDe,
  procesando,
  onAceptar,
  onRechazar,
  onContraofertar,
  onIrAlPago,
}: {
  oferta: Oferta;
  estado: Oferta["estado"];
  puedeResponder: boolean;
  puedeIrAlPago: boolean;
  esperandoA: RolOferta | null;
  nombreDe: (rol: RolOferta) => string;
  procesando: boolean;
  onAceptar: () => void;
  onRechazar: () => void;
  onContraofertar: () => void;
  onIrAlPago: (oferta: Oferta) => void;
}) {
  if (puedeResponder) {
    return (
      <View style={styles.pie}>
        <Text style={styles.nota} accessibilityLiveRegion="polite">
          Le toca responder
          {oferta.venceEn
            ? ` antes del ${formatearVencimiento(oferta.venceEn)}`
            : ""}
          .
        </Text>
        <PrimaryButton
          title="Aceptar"
          onPress={onAceptar}
          loading={procesando}
          disabled={procesando}
          loadingLabel="Procesando respuesta"
        />
        <View style={styles.secundarias}>
          <BotonSecundario
            texto="Rechazar"
            onPress={onRechazar}
            deshabilitado={procesando}
            peligro
          />
          <BotonSecundario
            texto="Contraoferta"
            onPress={onContraofertar}
            deshabilitado={procesando}
          />
        </View>
      </View>
    );
  }
  if (esperandoA) {
    return (
      // Si el turno fuera mío, `puedeResponder` sería true: aquí espera a la otra parte.
      <Text style={styles.nota}>
        Esperando respuesta de {nombreDe(esperandoA)}.
      </Text>
    );
  }
  if (estado === "Aceptada") {
    return (
      <View style={styles.pie}>
        <Text style={styles.nota}>
          Acordaron {formatearLempiras(oferta.montoActual)}.{" "}
          {oferta.pedidoId
            ? "Ya se creó el pedido con ese monto."
            : puedeIrAlPago
              ? "Falta elegir el pago y la entrega."
              : "Esperando que el comprador pague."}
        </Text>
        {puedeIrAlPago ? (
          <PrimaryButton
            title={oferta.pedidoId ? "Ver pedido" : "Ir al pago"}
            onPress={() => onIrAlPago(oferta)}
          />
        ) : null}
      </View>
    );
  }
  return (
    <Text style={styles.nota}>
      {estado === "Rechazada"
        ? "La oferta fue rechazada. Ya no se puede responder."
        : "La oferta venció sin respuesta. Ya no se puede responder."}
    </Text>
  );
}

const FONDO_TONO: Record<TonoOferta, string> = {
  enCurso: colors.border,
  exito: colors.success,
  problema: colors.error,
};

function Insignia({ texto, tono }: { texto: string; tono: TonoOferta }) {
  return (
    <View style={[styles.insignia, { backgroundColor: FONDO_TONO[tono] }]}>
      <Text style={styles.insigniaTexto}>{texto}</Text>
    </View>
  );
}

function BotonSecundario({
  texto,
  onPress,
  deshabilitado,
  peligro = false,
}: {
  texto: string;
  onPress: () => void;
  deshabilitado: boolean;
  peligro?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityLabel={texto}
      accessibilityState={{ disabled: deshabilitado }}
      style={({ pressed }) => [
        styles.secundario,
        peligro && styles.secundarioPeligro,
        deshabilitado && styles.inactivo,
        pressed && styles.presionado,
      ]}
    >
      <Text style={[styles.secundarioTexto, peligro && styles.textoPeligro]}>
        {texto}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 420,
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tipo: {
    color: colors.primary,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
    textTransform: "uppercase",
  },
  insignia: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  insigniaTexto: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
  },
  producto: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.body,
  },
  fila: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  clave: {
    flexShrink: 1,
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
  },
  tachado: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
    textDecorationLine: "line-through",
  },
  monto: {
    color: colors.primary,
    fontFamily: fonts.price,
    fontSize: fontSizes.price,
  },
  pie: { gap: spacing.sm, marginTop: spacing.xs },
  nota: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
  },
  secundarias: { flexDirection: "row", gap: spacing.sm },
  secundario: {
    flex: 1,
    minHeight: MIN_TOUCH,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secundarioPeligro: { borderColor: colors.error },
  secundarioTexto: {
    color: colors.text,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  textoPeligro: { color: colors.errorText },
  inactivo: { opacity: 0.5 },
  presionado: { opacity: 0.85 },
});
