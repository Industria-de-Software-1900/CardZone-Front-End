import type { Result } from "../../../../core/result/Result";
import type {
  EstadoPedido,
  PaginaPedidos,
  TipoHistorial,
} from "../entities/Pedido";

export type PedidosFallo = "sesion" | "red" | "servidor";

export interface PedidosRepository {
  listar(
    tipo: TipoHistorial,
    estado: EstadoPedido | null,
    pagina: number,
    tamano: number,
  ): Promise<Result<PaginaPedidos, PedidosFallo>>;
}
