import React, { createContext, ReactNode, useContext } from "react";
import type { ObtenerPortada } from "../application/ObtenerPortada";

/** Casos de uso inyectados para la portada (DIP). */
export interface DependenciasInicio {
  obtenerPortada: ObtenerPortada;
}

const Contexto = createContext<DependenciasInicio | null>(null);

export function DependenciasInicioProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasInicio;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasInicio(): DependenciasInicio {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error("Falta DependenciasInicioProvider en la raíz de la app");
  }
  return dependencias;
}
