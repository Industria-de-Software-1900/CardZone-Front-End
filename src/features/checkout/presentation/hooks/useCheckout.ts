import { useCallback, useMemo, useState } from "react";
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
    case "servidor":
      return "No pudimos crear el pedido. Inténtalo de nuevo.";
  }
}

/** Confirmar pedido: resumen, pago y entrega del vendedor, total y envío. */
export function useCheckout(
  deps: DependenciasCheckout,
  publicacionId: string,
  usuarioId: string | null,
) {
  const consultar = useCallback(
    () => deps.obtenerDetalle.ejecutar(publicacionId),
    [deps, publicacionId],
  );
  const consulta = useConsulta(consultar);
  const detalle = consulta.datos;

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
  const [sesionExpirada, setSesionExpirada] = useState(false);

  const bloqueo = !detalle
    ? null
    : usuarioId && detalle.vendedor.id === usuarioId
      ? "No puedes comprar tu propio anuncio."
      : agotado || !esActiva(detalle.estado) || !aceptaVenta(detalle.modalidad)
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
    const r = await deps.crearPedido.ejecutar(detalle.id, seleccion, opciones);
    setEnviando(false);
    if (r.ok) return r.value;
    if (r.error.tipo === "no-disponible") setAgotado(true);
    if (r.error.tipo === "sesion") setSesionExpirada(true);
    setErrorEnvio(mensajeFallo(r.error));
    return null;
  }, [bloqueo, deps, detalle, enviando, opciones, seleccion]);

  return {
    detalle,
    cargando: consulta.cargando,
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
    total: totalCheckout(detalle?.precio ?? null, costo),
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
