import { fail } from "../../../core/result/Result";
import { validarResena } from "../domain/Resena";
import type { ResenasRepository } from "../domain/ResenasRepository";

export class CalificarPedido {
  constructor(private readonly repo: ResenasRepository) {}
  async ejecutar(pedidoId: string, estrellas: number, comentario: string) {
    const error = validarResena(estrellas, comentario);
    if (error) return fail({ tipo: "rechazado" as const, mensaje: error });
    return this.repo.calificar(pedidoId, estrellas, comentario);
  }
}

export class ListarResenas {
  constructor(private readonly repo: ResenasRepository) {}
  ejecutar(usuarioId: string, pagina: number) {
    return this.repo.listar(usuarioId, pagina);
  }
}
