import {
  formatearLempiras,
  parsearMonto,
} from "../../../../core/format/moneda";
import type { Oferta, RolOferta } from "../entities/Oferta";

/** La oferta no puede bajar de la mitad del precio publicado. */
export const PORCENTAJE_MINIMO = 0.5;

/**
 * Límites de un monto. `piso` y `techo` son exclusivos y solo aplican a contraofertas:
 * el nuevo monto debe quedar entre el último de cada parte.
 */
export interface ContextoMonto {
  precioPublicado: number;
  piso?: number;
  techo?: number;
}

/** Regla de un monto (Strategy): devuelve el mensaje de error o `null`. */
export interface ReglaMonto {
  validar(monto: number, contexto: ContextoMonto): string | null;
}

export class MayorACero implements ReglaMonto {
  validar(monto: number): string | null {
    return monto > 0 ? null : "El monto debe ser mayor a cero.";
  }
}

export class MenorAlPrecio implements ReglaMonto {
  validar(monto: number, { precioPublicado }: ContextoMonto): string | null {
    return monto < precioPublicado
      ? null
      : `La oferta debe ser menor al precio publicado (${formatearLempiras(precioPublicado)}).`;
  }
}

export class MinimoPorcentaje implements ReglaMonto {
  constructor(private readonly porcentaje = PORCENTAJE_MINIMO) {}
  validar(monto: number, { precioPublicado }: ContextoMonto): string | null {
    const minimo = montoMinimo(precioPublicado, this.porcentaje);
    return monto >= minimo
      ? null
      : `La oferta mínima es ${formatearLempiras(minimo)}.`;
  }
}

export class DentroDelRango implements ReglaMonto {
  validar(monto: number, { piso, techo }: ContextoMonto): string | null {
    if (piso !== undefined && monto <= piso) {
      return `La contraoferta debe ser mayor a ${formatearLempiras(piso)}.`;
    }
    if (techo !== undefined && monto >= techo) {
      return `La contraoferta debe ser menor a ${formatearLempiras(techo)}.`;
    }
    return null;
  }
}

export const REGLAS_MONTO: ReglaMonto[] = [
  new MayorACero(),
  new MenorAlPrecio(),
  new MinimoPorcentaje(),
  new DentroDelRango(),
];

/** Mínimo permitido, redondeado al centavo hacia arriba. */
export function montoMinimo(
  precioPublicado: number,
  porcentaje = PORCENTAJE_MINIMO,
): number {
  return Math.ceil(precioPublicado * porcentaje * 100) / 100;
}

/** Valida lo que escribió la persona ("900", "L 1,250.50") contra todas las reglas. */
export function validarMontoOferta(
  texto: string,
  contexto: ContextoMonto,
  reglas: ReglaMonto[] = REGLAS_MONTO,
): { ok: true; monto: number } | { ok: false; mensaje: string } {
  if (texto.trim() === "") {
    return { ok: false, mensaje: "Ingrese el monto que desea ofrecer." };
  }
  const monto = parsearMonto(texto);
  if (monto === null) {
    return {
      ok: false,
      mensaje: "Ingrese un monto válido, por ejemplo 1250.00.",
    };
  }
  for (const regla of reglas) {
    const error = regla.validar(monto, contexto);
    if (error) return { ok: false, mensaje: error };
  }
  return { ok: true, monto };
}

/** Último monto que propuso cada parte; el vendedor arranca con el precio publicado. */
export function ultimoMontoDe(oferta: Oferta, rol: RolOferta): number | null {
  const autorId = rol === "comprador" ? oferta.compradorId : oferta.vendedorId;
  for (let i = oferta.rondas.length - 1; i >= 0; i--) {
    if (oferta.rondas[i].autorId === autorId) return oferta.rondas[i].monto;
  }
  return rol === "vendedor" ? oferta.precioPublicado : null;
}

/** Contexto de una contraoferta: entre lo último que ofreció el comprador y lo que pide el vendedor. */
export function contextoContraoferta(oferta: Oferta): ContextoMonto {
  const delComprador = ultimoMontoDe(oferta, "comprador");
  const delVendedor = ultimoMontoDe(oferta, "vendedor");
  return {
    precioPublicado: oferta.precioPublicado,
    piso: delComprador ?? undefined,
    techo: delVendedor ?? undefined,
  };
}
