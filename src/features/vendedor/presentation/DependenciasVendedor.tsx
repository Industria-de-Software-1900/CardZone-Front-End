import React, { createContext, ReactNode, useContext } from "react";
import type { ObtenerResumenVendedor } from "../application/ObtenerResumenVendedor";

/** Casos de uso inyectados para el panel del vendedor (DIP). */
export interface DependenciasVendedor {
  obtenerResumen: ObtenerResumenVendedor;
}

const Contexto = createContext<DependenciasVendedor | null>(null);

export function DependenciasVendedorProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasVendedor;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasVendedor(): DependenciasVendedor {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error("Falta DependenciasVendedorProvider en la raíz de la app");
  }
  return dependencias;
}
