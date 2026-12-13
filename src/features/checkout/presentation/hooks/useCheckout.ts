import { useCallback, useMemo, useState } from "react";
import { ok } from "../../../../core/result/Result";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import {
  aceptaVenta,
  esActiva,
} from "../../../catalog/domain/entities/Publicacion";
import {
  costoEntrega,
  entregaCompatible,
  hayErroresCheckout,
  opcionesDelVendedor,
  seleccionInicial,
  totalCheckout,
  validarCheckout,
  type MetodoPago,
  type PedidoCreado,
  type SeleccionCheckout,
  type TipoEntrega,
} from "../../domain/entities/Checkout";
import type { CheckoutFallo } from "../../domain/repositories/CheckoutRepository";
import type { DependenciasCheckout } from "../DependenciasCheckout";

export const MENSAJE_NO_DISPONIBLE = "Este artículo ya no está disponible";

function mensajeFallo(f: CheckoutFallo): string {
  switch (f.tipo) {
    case "no-disponible":
      return MENSAJE_NO_DISPONIBLE;
    case "rechazado":
      return f.mensaje;
    case "red":
      return "Revisa tu conexión e inténtalo de nuevo.";
    case "sesion":
      return "Tu sesión expiró.";
    case "pedido-existente":
      return "Ya existe un pedido para esta oferta.";
    case "servidor":
      return "No pudimos crear el pedido. Inténtalo de nuevo.";
  }
}

/** Confirmar pedido: resumen, pago y entrega del vendedor, total y envío. */
export function useCheckout(
  deps: DependenciasCheckout,
  publicacionId: string,
  usuarioId: string | null,
  ofertaId: string | null = null,
) {
  const consultar = useCallback(
    () => deps.obtenerDetalle.ejecutar(publicacionId),
    [deps, publicacionId],
  );
  const consulta = useConsulta(consultar);
  const detalle = consulta.datos;

  // Con oferta aceptada, el precio es el monto acordado y el pedido sale de la oferta.
  const consultaOferta = useConsulta(
    useCallback(
      async () => (ofertaId ? deps.obtenerOferta.ejecutar(ofertaId) : ok(null)),
      [deps, ofertaId],
    ),
  );
  const oferta = consultaOferta.datos;
  const errorOferta = ofertaId ? consultaOferta.error : null;

  const opciones = useMemo(
    () =>
      opcionesDelVendedor(
        detalle?.metodosPago ?? [],
        detalle?.tipoEntrega ?? [],
      ),
    [detalle],
  );
  const [elegido, setElegido] = useState<Partial<SeleccionCheckout>>({});
  const seleccion: SeleccionCheckout = useMemo(
    () => ({ ...seleccionInicial(opciones), ...elegido }),
    [elegido, opciones],
  );

  const [intentado, setIntentado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [agotado, setAgotado] = useState(false);
  const [pedidoExistenteId, setPedidoExistenteId] = useState<string | null>(
    null,
  );
  const [sesionExpirada, setSesionExpirada] = useState(false);

  const bloqueo = !detalle
    ? null
    : usuarioId && detalle.vendedor.id === usuarioId
      ? "No puedes comprar tu propio anuncio."
      : ofertaId && oferta && !oferta.aceptada
        ? "Esta oferta ya no está aceptada. Revísela en el chat."
        : ofertaId && errorOferta
          ? "No pudimos cargar la oferta. Intente de nuevo."
          : agotado ||
              !esActiva(detalle.estado) ||
              !aceptaVenta(detalle.modalidad)
            ? MENSAJE_NO_DISPONIBLE
            : opciones.metodosPago.length === 0 ||
                opciones.tiposEntrega.length === 0
              ? "El vendedor no tiene opciones de pago o entrega configuradas."
              : null;

  const elegirMetodo = (metodoPago: MetodoPago) =>
    setElegido((e) => {
      const entrega = e.tipoEntrega ?? seleccionInicial(opciones).tipoEntrega;
      // Si la entrega elegida no sirve con el nuevo método, se vuelve a elegir.
      return entrega && !entregaCompatible(metodoPago, entrega)
        ? { ...e, metodoPago, tipoEntrega: null }
        : { ...e, metodoPago };
    });
  const elegirEntrega = (tipoEntrega: TipoEntrega) =>
    setElegido((e) => ({ ...e, tipoEntrega }));
  const cambiarPunto = (puntoEncuentro: string) =>
    setElegido((e) => ({ ...e, puntoEncuentro }));

  const costo = costoEntrega(seleccion.tipoEntrega, detalle?.costoEnvio ?? 0);

  const confirmar = useCallback(async (): Promise<PedidoCreado | null> => {
    setIntentado(true);
    if (enviando || bloqueo || !detalle) return null;
    if (hayErroresCheckout(validarCheckout(seleccion, opciones))) return null;
    setEnviando(true);
    setErrorEnvio(null);
    const r = await deps.crearPedido.ejecutar(
      detalle.id,
      seleccion,
      opciones,
      ofertaId,
    );
    setEnviando(false);
    if (r.ok) return r.value;
    if (r.error.tipo === "pedido-existente") {
      setPedidoExistenteId(r.error.pedidoId);
      return null;
    }
    if (r.error.tipo === "no-disponible") setAgotado(true);
    if (r.error.tipo === "sesion") setSesionExpirada(true);
    setErrorEnvio(mensajeFallo(r.error));
    return null;
  }, [bloqueo, deps, detalle, enviando, opciones, seleccion]);

  return {
    detalle,
    cargando:
      consulta.cargando || (ofertaId !== null && consultaOferta.cargando),
    errorCarga:
      consulta.error === "no-encontrada"
        ? MENSAJE_NO_DISPONIBLE
        : consulta.error
          ? "No pudimos cargar el artículo."
          : null,
    recargar: consulta.recargar,
    opciones,
    seleccion,
    errores: intentado ? validarCheckout(seleccion, opciones) : {},
    costoEntrega: costo,
    /** Precio a pagar: el monto acordado si es una oferta, si no el del anuncio. */
    precio: oferta ? oferta.montoAcordado : (detalle?.precio ?? null),
    pedidoExistente: pedidoExistenteId ?? oferta?.pedidoId ?? null,
    total: totalCheckout(
      oferta ? oferta.montoAcordado : (detalle?.precio ?? null),
      costo,
    ),
    bloqueo,
    enviando,
    errorEnvio,
    sesionExpirada,
    elegirMetodo,
    elegirEntrega,
    cambiarPunto,
    confirmar,
  };
}
