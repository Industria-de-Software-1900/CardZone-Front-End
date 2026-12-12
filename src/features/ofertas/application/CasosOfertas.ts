import { fail, type Result } from "../../../core/result/Result";
import type { Oferta } from "../domain/entities/Oferta";
import {
  MENSAJES_CONFLICTO,
  type OfertasFallo,
} from "../domain/errors/OfertasFallo";
import type { OfertasRepository } from "../domain/repositories/OfertasRepository";
import {
  accionesDeOferta,
  estadoVigente,
} from "../domain/services/turnoOferta";
import {
  contextoContraoferta,
  validarMontoOferta,
} from "../domain/validation/reglasOferta";

type Reloj = () => Date;
const ahoraReal: Reloj = () => new Date();

/**
 * Evita mandar una respuesta que el backend rechazaría con 409: oferta resuelta,
 * vencida, o que no le toca a quien responde.
 */
function sinTurno(
  oferta: Oferta,
  miId: string | null,
  ahora: Date,
): OfertasFallo | null {
  const acciones = accionesDeOferta(oferta, miId, ahora);
  if (acciones.rol === null) return { tipo: "sinPermiso" };
  if (acciones.puedeResponder) return null;
  const codigo =
    acciones.esperandoA !== null
      ? "NoEsSuTurno"
      : estadoVigente(oferta, ahora) === "Vencida"
        ? "OfertaVencida"
        : "OfertaResuelta";
  return { tipo: "conflicto", codigo, mensaje: MENSAJES_CONFLICTO[codigo] };
}

export interface DatosNuevaOferta {
  publicacionId: string;
  precioPublicado: number;
  /** Lo que escribió el comprador. */
  monto: string;
}

export class HacerOferta {
  constructor(private readonly repository: OfertasRepository) {}

  async ejecutar(
    datos: DatosNuevaOferta,
  ): Promise<Result<Oferta, OfertasFallo>> {
    const validado = validarMontoOferta(datos.monto, {
      precioPublicado: datos.precioPublicado,
    });
    if (!validado.ok) {
      return fail({ tipo: "invalido", mensaje: validado.mensaje });
    }
    return this.repository.crear(datos.publicacionId, validado.monto);
  }
}

export class ListarOfertasDeConversacion {
  constructor(private readonly repository: OfertasRepository) {}
  ejecutar(conversacionId: string): Promise<Result<Oferta[], OfertasFallo>> {
    return this.repository.listarDeConversacion(conversacionId);
  }
}

export class AceptarOferta {
  constructor(
    private readonly repository: OfertasRepository,
    private readonly reloj: Reloj = ahoraReal,
  ) {}

  async ejecutar(
    oferta: Oferta,
    miId: string | null,
  ): Promise<Result<Oferta, OfertasFallo>> {
    const bloqueo = sinTurno(oferta, miId, this.reloj());
    if (bloqueo) return fail(bloqueo);
    return this.repository.aceptar(oferta.id);
  }
}

export class RechazarOferta {
  constructor(
    private readonly repository: OfertasRepository,
    private readonly reloj: Reloj = ahoraReal,
  ) {}

  async ejecutar(
    oferta: Oferta,
    miId: string | null,
  ): Promise<Result<Oferta, OfertasFallo>> {
    const bloqueo = sinTurno(oferta, miId, this.reloj());
    if (bloqueo) return fail(bloqueo);
    return this.repository.rechazar(oferta.id);
  }
}

export class Contraofertar {
  constructor(
    private readonly repository: OfertasRepository,
    private readonly reloj: Reloj = ahoraReal,
  ) {}

  async ejecutar(
    oferta: Oferta,
    miId: string | null,
    monto: string,
  ): Promise<Result<Oferta, OfertasFallo>> {
    const bloqueo = sinTurno(oferta, miId, this.reloj());
    if (bloqueo) return fail(bloqueo);
    const validado = validarMontoOferta(monto, contextoContraoferta(oferta));
    if (!validado.ok) {
      return fail({ tipo: "invalido", mensaje: validado.mensaje });
    }
    return this.repository.contraofertar(oferta.id, validado.monto);
  }
}
