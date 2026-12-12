import { HttpClient, NetworkError } from "../../../core/http/HttpClient";
import { fail, ok, type Result } from "../../../core/result/Result";
import type {
  EstadoPedido,
  PaginaPedidos,
  TipoHistorial,
} from "../domain/entities/Pedido";
import type {
  PedidosFallo,
  PedidosRepository,
} from "../domain/repositories/PedidosRepository";
import { aPaginaPedidos } from "./mappers/pedidosMapper";

/**
 * Contrato supuesto de [BE] HU-05.3 (aún no está en el backend).
 * Si cambia, ajustar solo aquí y en pedidosMapper.
 */
export const RUTAS_PEDIDOS: Record<TipoHistorial, string> = {
  compras: "/api/v1/pedidos/compras",
  ventas: "/api/v1/pedidos/ventas",
};

export class HttpPedidosRepository implements PedidosRepository {
  constructor(private readonly http: HttpClient) {}

  async listar(
    tipo: TipoHistorial,
    estado: EstadoPedido | null,
    pagina: number,
    tamano: number,
  ): Promise<Result<PaginaPedidos, PedidosFallo>> {
    const query = new URLSearchParams();
    if (estado) query.set("estado", estado);
    query.set("pagina", String(pagina));
    query.set("tamano", String(tamano));
    try {
      const { status, data } = await this.http.send({
        method: "GET",
        path: `${RUTAS_PEDIDOS[tipo]}?${query.toString()}`,
      });
      if (status === 401) return fail("sesion");
      if (status !== 200) return fail("servidor");
      const pagina = aPaginaPedidos(data);
      return pagina ? ok(pagina) : fail("servidor");
    } catch (error) {
      return fail(error instanceof NetworkError ? "red" : "servidor");
    }
  }
}
