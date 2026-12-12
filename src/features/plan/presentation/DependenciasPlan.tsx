import React, { createContext, ReactNode, useContext } from "react";
import type { ObtenerEstadoPlan } from "../application/ObtenerEstadoPlan";

/** Casos de uso inyectados para el aviso de plan (DIP). */
export interface DependenciasPlan {
  obtenerEstadoPlan: ObtenerEstadoPlan;
}

const Contexto = createContext<DependenciasPlan | null>(null);

export function DependenciasPlanProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasPlan;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasPlan(): DependenciasPlan {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error("Falta DependenciasPlanProvider en la raíz de la app");
  }
  return dependencias;
}
