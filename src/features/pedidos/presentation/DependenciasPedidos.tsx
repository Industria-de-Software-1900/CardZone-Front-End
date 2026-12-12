import React, { createContext, ReactNode, useContext } from "react";
import type { ListarPedidos } from "../application/ListarPedidos";

export interface DependenciasPedidos {
  listarPedidos: ListarPedidos;
}

const Contexto = createContext<DependenciasPedidos | null>(null);

export function DependenciasPedidosProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasPedidos;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasPedidos(): DependenciasPedidos {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error("Falta DependenciasPedidosProvider en la raíz de la app");
  }
  return dependencias;
}
