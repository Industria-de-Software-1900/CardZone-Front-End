import { useCallback } from "react";
import { usePaginado } from "../../../../core/paginacion/usePaginado";
import type { ListarPedidos } from "../../application/ListarPedidos";
import type { EstadoPedido, TipoHistorial } from "../../domain/entities/Pedido";

/** Historial paginado; cambiar de pestaña o de estado reinicia en la página 1. */
export function useHistorialPedidos(
  listar: ListarPedidos,
  tipo: TipoHistorial,
  estado: EstadoPedido | null,
) {
  const cargar = useCallback(
    (pagina: number) => listar.ejecutar(tipo, estado, pagina),
    [listar, tipo, estado],
  );
  const historial = usePaginado(`${tipo}|${estado ?? ""}`, cargar);
  return { ...historial, sesionExpirada: historial.error === "sesion" };
}
