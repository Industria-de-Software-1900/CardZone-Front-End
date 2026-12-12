import React, { createContext, ReactNode, useContext } from "react";
import type {
  ConfirmarComprobante,
  ObtenerPagoPedido,
  RechazarComprobante,
  SubirComprobante,
} from "../application/CasosPago";
import type { SelectorComprobante } from "../application/SelectorComprobante";

export interface DependenciasPagos {
  obtenerPago: ObtenerPagoPedido;
  subirComprobante: SubirComprobante;
  confirmarComprobante: ConfirmarComprobante;
  rechazarComprobante: RechazarComprobante;
  selector: SelectorComprobante;
}

const Contexto = createContext<DependenciasPagos | null>(null);

export function DependenciasPagosProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasPagos;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasPagos(): DependenciasPagos {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error("Falta DependenciasPagosProvider en la raíz de la app");
  }
  return dependencias;
}
