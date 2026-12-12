import type { EstadoPedido, TipoHistorial } from "../domain/entities/Pedido";
import type { PedidosRepository } from "../domain/repositories/PedidosRepository";

export const TAMANO_PAGINA_PEDIDOS = 20;

/** Historial de compras o ventas del usuario, filtrable por estado. */
export class ListarPedidos {
  constructor(private readonly repo: PedidosRepository) {}

  ejecutar(tipo: TipoHistorial, estado: EstadoPedido | null, pagina: number) {
    return this.repo.listar(tipo, estado, pagina, TAMANO_PAGINA_PEDIDOS);
  }
}
