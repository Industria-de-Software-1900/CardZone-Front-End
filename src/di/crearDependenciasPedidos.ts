import type { HttpClient } from "../core/http/HttpClient";
import { ListarPedidos } from "../features/pedidos/application/ListarPedidos";
import { HttpPedidosRepository } from "../features/pedidos/infrastructure/HttpPedidosRepository";
import type { DependenciasPedidos } from "../features/pedidos/presentation/DependenciasPedidos";

/** Raíz de composición (IoC) del historial de compras y ventas. */
export function crearDependenciasPedidos(
  http: HttpClient,
): DependenciasPedidos {
  return { listarPedidos: new ListarPedidos(new HttpPedidosRepository(http)) };
}
