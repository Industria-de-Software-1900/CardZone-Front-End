import { fail } from "../../../core/result/Result";
import type { ArchivoComprobante } from "../domain/entities/PagoPedido";
import type { PagosRepository } from "../domain/repositories/PagosRepository";
import { validarComprobante } from "../domain/validation/reglasComprobante";

export class ObtenerPagoPedido {
  constructor(private readonly repo: PagosRepository) {}
  ejecutar(pedidoId: string) {
    return this.repo.obtener(pedidoId);
  }
}

/** Valida en el cliente antes de subir, para no gastar datos en un archivo inválido. */
export class SubirComprobante {
  constructor(private readonly repo: PagosRepository) {}
  async ejecutar(pedidoId: string, archivo: ArchivoComprobante) {
    const motivo = validarComprobante(archivo);
    if (motivo) return fail({ tipo: "rechazado" as const, mensaje: motivo });
    return this.repo.subirComprobante(pedidoId, archivo);
  }
}

export class ConfirmarComprobante {
  constructor(private readonly repo: PagosRepository) {}
  ejecutar(pedidoId: string) {
    return this.repo.confirmar(pedidoId);
  }
}

export class RechazarComprobante {
  constructor(private readonly repo: PagosRepository) {}
  ejecutar(pedidoId: string, motivo: string) {
    return this.repo.rechazar(pedidoId, motivo.trim() || null);
  }
}
