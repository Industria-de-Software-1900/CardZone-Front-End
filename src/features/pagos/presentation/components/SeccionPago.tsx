import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Esqueleto } from "../../../../components/Esqueleto";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { formatearLempiras } from "../../../../core/format/moneda";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import { TAMANO_MAXIMO_COMPROBANTE_MB } from "../../domain/validation/reglasComprobante";
import {
  etiquetaEstadoPago,
  horasRestantes,
  PLAZO_CONFIRMACION_HORAS,
  puedeDecidir,
  puedeSubirComprobante,
  type EstadoPago,
  type PagoPedido,
} from "../../domain/entities/PagoPedido";
import type { usePagoPedido } from "../hooks/usePagoPedido";
import { ModalDecision, type Decision } from "./ModalDecision";
import { VisorComprobante } from "./VisorComprobante";
import { VistaComprobante, type ArchivoVisible } from "./VistaComprobante";

type VM = ReturnType<typeof usePagoPedido>;

const COLOR_ESTADO: Record<EstadoPago, string> = {
  PendienteComprobante: colors.condition,
  ComprobanteEnviado: colors.primary,
  Confirmado: colors.success,
  Rechazado: colors.error,
  Reembolsado: colors.textSecondary,
};

/** Pago por transferencia: el comprador sube el comprobante y el vendedor lo revisa. */
export function SeccionPago({ vm }: { vm: VM }) {
  const [visor, setVisor] = useState<ArchivoVisible | null>(null);

  if (vm.cargando) {
    return (
      <View style={styles.tarjeta}>
        <Esqueleto alto={24} ancho="60%" />
        <Esqueleto alto={160} />
      </View>
    );
  }
  if (!vm.pago) {
    return (
      <EstadoVacio
        icono="⚠️"
        titulo="No pudimos cargar el pago"
        mensaje={vm.errorCarga ?? undefined}
        accion={{ texto: "Reintentar", onPress: vm.recargar }}
      />
    );
  }

  const pago = vm.pago;
  return (
    <View style={styles.tarjeta}>
      <View style={styles.cabecera}>
        <Text style={styles.titulo} accessibilityRole="header">
          Pago por transferencia
        </Text>
        <BadgeEstadoPago estado={pago.estado} />
      </View>
      <Text style={styles.monto}>
        Total:{" "}
        <Text style={styles.montoValor}>{formatearLempiras(pago.total)}</Text>
      </Text>

      {pago.rol === "comprador" ? (
        <VistaComprador vm={vm} pago={pago} onVer={setVisor} />
      ) : (
        <VistaVendedor vm={vm} pago={pago} onVer={setVisor} />
      )}

      {vm.errorAccion ? (
        <Text style={styles.error} accessibilityRole="alert">
          {vm.errorAccion}
        </Text>
      ) : null}

      <VisorComprobante archivo={visor} onCerrar={() => setVisor(null)} />
    </View>
  );
}

export function BadgeEstadoPago({ estado }: { estado: EstadoPago }) {
  const color = COLOR_ESTADO[estado];
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={[styles.badgeTexto, { color }]}>
        {etiquetaEstadoPago(estado)}
      </Text>
    </View>
  );
}

const comprobanteVisible = (pago: PagoPedido): ArchivoVisible | null =>
  pago.comprobante
    ? {
        uri: pago.comprobante.url,
        mimeType: pago.comprobante.mimeType,
        nombre: pago.comprobante.nombre,
      }
    : null;

interface PropsVista {
  vm: VM;
  pago: PagoPedido;
  onVer: (archivo: ArchivoVisible) => void;
}

function VistaComprador({ vm, pago, onVer }: PropsVista) {
  if (!puedeSubirComprobante(pago)) {
    const enviado = comprobanteVisible(pago);
    return (
      <View style={styles.bloque}>
        <Text style={styles.aviso}>
          {pago.estado === "Confirmado"
            ? "✅ El vendedor confirmó tu pago y preparará el envío."
            : pago.estado === "Reembolsado"
              ? "↩️ Tu pago fue reembolsado."
              : "🕒 El vendedor lo verá antes de enviar."}
        </Text>
        {enviado ? (
          <VistaComprobante archivo={enviado} onAbrir={() => onVer(enviado)} />
        ) : null}
      </View>
    );
  }

  const enviando = vm.enCurso === "enviar";
  return (
    <View style={styles.bloque}>
      {pago.estado === "Rechazado" ? (
        <View style={[styles.alerta, styles.alertaError]}>
          <Text style={styles.alertaTitulo}>
            El vendedor rechazó tu comprobante
          </Text>
          {pago.motivoRechazo ? (
            <Text style={styles.alertaTexto}>Motivo: {pago.motivoRechazo}</Text>
          ) : null}
          <Text style={styles.alertaTexto}>Sube uno nuevo para continuar.</Text>
        </View>
      ) : null}

      <Text style={styles.subtitulo}>
        Sube tu comprobante de transferencia acá
      </Text>

      {vm.archivo ? (
        <>
          <VistaComprobante
            archivo={vm.archivo}
            onAbrir={() => vm.archivo && onVer(vm.archivo)}
          />
          <View style={styles.fila}>
            <Boton
              texto="Quitar"
              variante="secundario"
              onPress={vm.quitarArchivo}
              deshabilitado={enviando}
            />
            <Boton
              texto="Enviar comprobante"
              onPress={() => void vm.enviar()}
              cargando={enviando}
            />
          </View>
        </>
      ) : (
        <>
          <View style={styles.opciones}>
            {vm.puedeTomarFoto ? (
              <Boton
                texto="📷 Tomar foto"
                variante="secundario"
                onPress={() => void vm.elegir("camara")}
              />
            ) : null}
            <Boton
              texto="🖼️ Elegir imagen"
              variante="secundario"
              onPress={() => void vm.elegir("galeria")}
            />
            <Boton
              texto="📄 Subir PDF"
              variante="secundario"
              onPress={() => void vm.elegir("pdf")}
            />
          </View>
          <Text style={styles.ayuda}>
            Imagen (JPG, PNG, WebP) o PDF · máx. {TAMANO_MAXIMO_COMPROBANTE_MB}{" "}
            MB. Asegúrate de que se vean el monto y la fecha.
          </Text>
        </>
      )}
      {vm.errorArchivo ? (
        <Text style={styles.error} accessibilityRole="alert">
          {vm.errorArchivo}
        </Text>
      ) : null}
    </View>
  );
}

function VistaVendedor({ vm, pago, onVer }: PropsVista) {
  const [visto, setVisto] = useState(false);
  const [decision, setDecision] = useState<Decision | null>(null);
  const comprobante = comprobanteVisible(pago);

  if (!puedeDecidir(pago) || !comprobante) {
    return (
      <View style={styles.bloque}>
        <Text style={styles.aviso}>
          {pago.estado === "PendienteComprobante"
            ? "🕒 Esperando que el comprador suba el comprobante."
            : pago.estado === "Rechazado"
              ? "Rechazaste el comprobante. El comprador puede subir uno nuevo."
              : pago.estado === "Reembolsado"
                ? "↩️ El pago de este pedido fue reembolsado."
                : "✅ Confirmaste el pago. Ya puedes enviar el pedido."}
        </Text>
        {comprobante ? (
          <VistaComprobante
            archivo={comprobante}
            onAbrir={() => onVer(comprobante)}
          />
        ) : null}
      </View>
    );
  }

  const horas = horasRestantes(pago.venceEn);
  const abrir = () => {
    setVisto(true);
    onVer(comprobante);
  };
  const aceptar = async (motivo: string) => {
    const ok =
      decision === "confirmar"
        ? await vm.confirmar()
        : await vm.rechazar(motivo);
    if (ok) setDecision(null);
  };

  return (
    <View style={styles.bloque}>
      <View style={[styles.alerta, styles.alertaAviso]}>
        <Text style={styles.alertaTitulo}>
          El comprador subió un comprobante. Tienes {PLAZO_CONFIRMACION_HORAS}{" "}
          horas
        </Text>
        <Text style={styles.alertaTexto}>
          {horas === null
            ? "Revisa que el monto haya llegado a tu cuenta."
            : horas === 0
              ? "El plazo para decidir venció."
              : `Te ${horas === 1 ? "queda 1 hora" : `quedan ${horas} horas`} para decidir.`}
        </Text>
      </View>

      <VistaComprobante archivo={comprobante} onAbrir={abrir} />

      {!visto ? (
        <Text style={styles.ayuda}>
          Abre el comprobante en pantalla completa para habilitar Confirmar y
          Rechazar.
        </Text>
      ) : null}
      <View style={styles.fila}>
        <Boton
          texto="Rechazar"
          variante="peligro"
          deshabilitado={!visto}
          onPress={() => setDecision("rechazar")}
        />
        <Boton
          texto="Confirmar"
          variante="exito"
          deshabilitado={!visto}
          onPress={() => setDecision("confirmar")}
        />
      </View>

      <ModalDecision
        decision={decision}
        enviando={vm.enCurso === "confirmar" || vm.enCurso === "rechazar"}
        onAceptar={(motivo) => void aceptar(motivo)}
        onCancelar={() => setDecision(null)}
      />
    </View>
  );
}

type Variante = "primario" | "secundario" | "exito" | "peligro";

function Boton({
  texto,
  onPress,
  variante = "primario",
  deshabilitado = false,
  cargando = false,
}: {
  texto: string;
  onPress: () => void;
  variante?: Variante;
  deshabilitado?: boolean;
  cargando?: boolean;
}) {
  const inactivo = deshabilitado || cargando;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactivo}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactivo, busy: cargando }}
      style={({ pressed }) => [
        styles.boton,
        styles[variante],
        inactivo && styles.inactivo,
        pressed && styles.presionado,
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={colors.onPrimary} />
      ) : (
        <Text
          style={
            variante === "secundario" ? styles.botonTextoSec : styles.botonTexto
          }
        >
          {texto}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  titulo: { color: colors.text, fontFamily: fonts.h2, fontSize: fontSizes.h2 },
  monto: { color: colors.textSecondary, fontFamily: fonts.body },
  montoValor: { color: colors.primary, fontFamily: fonts.price },
  bloque: { gap: spacing.md },
  subtitulo: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  aviso: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  ayuda: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  error: {
    color: colors.errorText,
    fontFamily: fonts.label,
    fontSize: fontSizes.small,
  },
  alerta: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  alertaAviso: { borderColor: colors.condition },
  alertaError: { borderColor: colors.error },
  alertaTitulo: { color: colors.text, fontFamily: fonts.label, fontSize: 14 },
  alertaTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  badge: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  badgeTexto: { fontFamily: fonts.label, fontSize: fontSizes.label },
  opciones: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  fila: { flexDirection: "row", gap: spacing.sm, justifyContent: "flex-end" },
  boton: {
    minHeight: MIN_TOUCH,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  primario: { backgroundColor: colors.primary },
  secundario: { borderWidth: 1, borderColor: colors.border },
  exito: { backgroundColor: colors.success },
  peligro: { backgroundColor: colors.error },
  inactivo: { opacity: 0.5 },
  presionado: { opacity: 0.8 },
  botonTexto: { color: colors.onPrimary, fontFamily: fonts.button },
  botonTextoSec: { color: colors.text, fontFamily: fonts.button },
});
