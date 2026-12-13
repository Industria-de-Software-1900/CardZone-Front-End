import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { Esqueleto } from "../../../../components/Esqueleto";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { EtiquetaCondicion } from "../../../../components/EtiquetaCondicion";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TextField } from "../../../../components/TextField";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import { useRequiereVerificacion } from "../../../auth/presentation/hooks/usarGuardVerificacion";
import { formatearLempiras } from "../../../../core/format/moneda";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  sizes,
  spacing,
} from "../../../../theme/tokens";
import {
  etiquetaCondicion,
  etiquetaEntrega,
  etiquetaPago,
  type DetallePublicacion,
} from "../../../catalog/domain/entities/Publicacion";
import {
  entregaCompatible,
  PUNTO_ENCUENTRO_MAXIMO,
} from "../../domain/entities/Checkout";
import { useDependenciasCheckout } from "../DependenciasCheckout";
import { useCheckout } from "../hooks/useCheckout";

type Props = NativeStackScreenProps<AuthStackParamList, "Checkout">;

const AYUDA_PAGO: Record<string, string> = {
  Transferencia: "Subirás el comprobante después de confirmar.",
  Efectivo: "Pagas al vendedor al recibir el artículo.",
  ContraEntrega: "Pagas a la empresa de encomienda al recibirlo.",
};

/** Confirmar pedido (HU-05.1): resumen, pago, entrega y total. */
export function CheckoutScreen({ navigation, route }: Props) {
  const deps = useDependenciasCheckout();
  const { usuario, estaAutenticado } = useAuthState();
  useRequiereVerificacion(navigation, "comprar");
  const ofertaId = route.params.ofertaId ?? null;
  const vm = useCheckout(
    deps,
    route.params.publicacionId,
    usuario?.id ?? null,
    ofertaId,
  );

  // Si la oferta ya tiene pedido (otro intento, otro dispositivo), se va a su seguimiento.
  const { pedidoExistente } = vm;
  useEffect(() => {
    if (pedidoExistente) {
      navigation.replace("SeguimientoPedido", { id: pedidoExistente });
    }
  }, [pedidoExistente, navigation]);

  useEffect(() => {
    if (!estaAutenticado || vm.sesionExpirada) navigation.replace("Login");
  }, [estaAutenticado, vm.sesionExpirada, navigation]);

  const confirmar = async () => {
    const pedido = await vm.confirmar();
    if (!pedido) return;
    // Transferencia: el seguimiento muestra la sección de pago (comprobante).
    // Efectivo / contra entrega: el detalle del pedido, sin comprobante.
    navigation.replace("SeguimientoPedido", {
      id: pedido.id,
      metodoPago: pedido.metodoPago,
    });
  };

  return (
    <MarcoPrincipal>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.columna}>
          <Text style={styles.titulo} accessibilityRole="header">
            Confirmar pedido
          </Text>

          {vm.cargando ? (
            <>
              <Esqueleto alto={112} />
              <Esqueleto alto={180} />
            </>
          ) : !vm.detalle ? (
            <EstadoVacio
              icono="⚠️"
              titulo={vm.errorCarga ?? "No pudimos cargar el artículo."}
              accion={{ texto: "Reintentar", onPress: vm.recargar }}
            />
          ) : (
            <>
              <Resumen detalle={vm.detalle} precio={vm.precio} />

              {vm.bloqueo ? (
                <Text style={styles.bloqueo} accessibilityRole="alert">
                  {vm.bloqueo}
                </Text>
              ) : null}

              <Seccion titulo="Método de pago" error={vm.errores.metodoPago}>
                {vm.opciones.metodosPago.map((m) => (
                  <Opcion
                    key={m}
                    titulo={etiquetaPago(m)}
                    detalle={AYUDA_PAGO[m]}
                    activa={vm.seleccion.metodoPago === m}
                    onPress={() => vm.elegirMetodo(m)}
                  />
                ))}
              </Seccion>

              <Seccion titulo="Entrega" error={vm.errores.tipoEntrega}>
                {vm.opciones.tiposEntrega.map((e) => {
                  const compatible =
                    !vm.seleccion.metodoPago ||
                    entregaCompatible(vm.seleccion.metodoPago, e);
                  return (
                    <Opcion
                      key={e}
                      titulo={etiquetaEntrega(e)}
                      detalle={
                        !compatible
                          ? `No disponible con ${etiquetaPago(vm.seleccion.metodoPago ?? "")}`
                          : e === "Encomienda"
                            ? vm.detalle!.costoEnvio > 0
                              ? `Envío ${formatearLempiras(vm.detalle!.costoEnvio)}`
                              : "Envío incluido"
                            : "Acuerdan un lugar para verse"
                      }
                      activa={vm.seleccion.tipoEntrega === e}
                      deshabilitada={!compatible}
                      onPress={() => vm.elegirEntrega(e)}
                    />
                  );
                })}
                {vm.seleccion.tipoEntrega === "EnPersona" ? (
                  <TextField
                    label="Punto de encuentro"
                    placeholder="Ej: City Mall, Tegucigalpa"
                    value={vm.seleccion.puntoEncuentro}
                    onChangeText={vm.cambiarPunto}
                    maxLength={PUNTO_ENCUENTRO_MAXIMO}
                    error={vm.errores.puntoEncuentro}
                  />
                ) : null}
              </Seccion>

              <View style={styles.totales}>
                <Fila
                  etiqueta={ofertaId ? "Monto acordado" : "Precio"}
                  valor={formatearLempiras(vm.precio ?? 0)}
                />
                <Fila
                  etiqueta="Entrega"
                  valor={formatearLempiras(vm.costoEntrega)}
                />
                <View style={styles.divisor} />
                <Fila
                  etiqueta="Total"
                  valor={formatearLempiras(vm.total)}
                  destacado
                />
              </View>

              <ErrorMessage message={vm.errorEnvio ?? undefined} />
              <PrimaryButton
                title={ofertaId ? "Confirmar pago" : "Confirmar compra"}
                loadingLabel="Enviando…"
                onPress={() => void confirmar()}
                loading={vm.enviando}
                disabled={vm.enviando || vm.bloqueo !== null}
              />
            </>
          )}
        </View>
      </ScrollView>
    </MarcoPrincipal>
  );
}

function Resumen({
  detalle: d,
  precio,
}: {
  detalle: DetallePublicacion;
  precio: number | null;
}) {
  const condicion = etiquetaCondicion(d);
  const subtitulo = d.carta
    ? [d.carta.juego, d.carta.setEdicion].filter(Boolean).join(" · ")
    : d.videojuego
      ? [d.videojuego.plataforma, d.videojuego.region]
          .filter(Boolean)
          .join(" · ")
      : d.categoria.nombre;
  const foto = d.fotos.find((f) => !f.esReverso) ?? d.fotos[0];
  return (
    <View style={styles.resumen}>
      {foto ? (
        <Image source={{ uri: foto.url }} style={styles.foto} />
      ) : (
        <View style={[styles.foto, styles.sinFoto]} />
      )}
      <View style={styles.resumenTextos}>
        <Text style={styles.nombre} numberOfLines={2}>
          {d.titulo}
        </Text>
        {subtitulo ? (
          <Text style={styles.secundario} numberOfLines={1}>
            {subtitulo}
          </Text>
        ) : null}
        <EtiquetaCondicion
          codigo={condicion.codigo}
          verificada={condicion.verificada}
        />
        <Text style={styles.precio}>{formatearLempiras(precio ?? 0)}</Text>
      </View>
    </View>
  );
}

function Seccion({
  titulo,
  error,
  children,
}: {
  titulo: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.seccion} accessibilityRole="radiogroup">
      <Text style={styles.subtitulo}>{titulo}</Text>
      {children}
      <ErrorMessage message={error} />
    </View>
  );
}

function Opcion({
  titulo,
  detalle,
  activa,
  deshabilitada = false,
  onPress,
}: {
  titulo: string;
  detalle?: string;
  activa: boolean;
  deshabilitada?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitada}
      accessibilityRole="radio"
      accessibilityState={{ checked: activa, disabled: deshabilitada }}
      style={[
        styles.opcion,
        activa && styles.opcionActiva,
        deshabilitada && styles.opcionInactiva,
      ]}
    >
      <View style={[styles.radio, activa && styles.radioActivo]}>
        {activa ? <View style={styles.radioPunto} /> : null}
      </View>
      <View style={styles.opcionTextos}>
        <Text style={styles.opcionTitulo}>{titulo}</Text>
        {detalle ? <Text style={styles.secundario}>{detalle}</Text> : null}
      </View>
    </Pressable>
  );
}

function Fila({
  etiqueta,
  valor,
  destacado = false,
}: {
  etiqueta: string;
  valor: string;
  destacado?: boolean;
}) {
  return (
    <View style={styles.fila}>
      <Text style={destacado ? styles.totalEtiqueta : styles.secundario}>
        {etiqueta}
      </Text>
      <Text style={destacado ? styles.totalValor : styles.valor}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: spacing.lg, paddingBottom: spacing.xxl },
  columna: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  titulo: { color: colors.text, fontFamily: fonts.h2, fontSize: fontSizes.h2 },
  resumen: {
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  foto: {
    width: sizes.miniatura,
    height: sizes.miniatura * (4 / 3),
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  sinFoto: { borderWidth: 1, borderColor: colors.border },
  resumenTextos: { flex: 1, gap: spacing.xs },
  nombre: { color: colors.text, fontFamily: fonts.label, fontSize: 16 },
  precio: {
    color: colors.primary,
    fontFamily: fonts.price,
    fontSize: fontSizes.price,
  },
  secundario: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  bloqueo: {
    color: colors.errorText,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  seccion: { gap: spacing.sm },
  subtitulo: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  opcion: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: MIN_TOUCH,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  opcionActiva: { borderColor: colors.primary },
  opcionInactiva: { opacity: 0.5 },
  radio: {
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.textSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  radioActivo: { borderColor: colors.primary },
  radioPunto: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  opcionTextos: { flex: 1, gap: 2 },
  opcionTitulo: { color: colors.text, fontFamily: fonts.label, fontSize: 14 },
  totales: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  fila: { flexDirection: "row", justifyContent: "space-between" },
  valor: { color: colors.text, fontFamily: fonts.body },
  divisor: { height: 1, backgroundColor: colors.border },
  totalEtiqueta: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  totalValor: {
    color: colors.primary,
    fontFamily: fonts.price,
    fontSize: fontSizes.priceLarge,
  },
});
