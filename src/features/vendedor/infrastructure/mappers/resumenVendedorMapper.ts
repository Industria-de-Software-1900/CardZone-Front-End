import type {
  AccionPendiente,
  ResumenVendedor,
} from "../../domain/entities/ResumenVendedor";
import { esTipoAccion } from "../../domain/services/accionesPendientes";

function comoObjeto(valor: unknown): Record<string, unknown> | null {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor)
    ? Object.fromEntries(Object.entries(valor))
    : null;
}

const numero = (valor: unknown): number =>
  typeof valor === "number" && Number.isFinite(valor) ? valor : 0;

/** `GET /vendedor/resumen` → dominio. Devuelve `null` si la respuesta no tiene la forma esperada. */
export function aResumenVendedor(data: unknown): ResumenVendedor | null {
  const raiz = comoObjeto(data);
  const ventas = comoObjeto(raiz?.ventasMes);
  const porCobrar = comoObjeto(raiz?.porCobrar);
  if (!raiz || !ventas || !porCobrar) return null;

  const acciones: AccionPendiente[] = [];
  for (const item of Array.isArray(raiz.acciones) ? raiz.acciones : []) {
    const accion = comoObjeto(item);
    if (accion && esTipoAccion(accion.tipo)) {
      acciones.push({ tipo: accion.tipo, cantidad: numero(accion.cantidad) });
    }
  }

  return {
    ventasMes: {
      mes: typeof ventas.mes === "string" ? ventas.mes : "",
      cantidad: numero(ventas.cantidad),
      monto: numero(ventas.monto),
    },
    porCobrar: {
      cantidad: numero(porCobrar.cantidad),
      monto: numero(porCobrar.monto),
    },
    acciones,
  };
}
