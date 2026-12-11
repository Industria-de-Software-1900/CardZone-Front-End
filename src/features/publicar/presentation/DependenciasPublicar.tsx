import React, { createContext, ReactNode, useContext } from "react";
import type { ObtenerCatalogosPublicacion } from "../application/ObtenerCatalogosPublicacion";

/**
 * Casos de uso inyectados para el flujo de publicación (DIP).
 */
export interface DependenciasPublicar {
  obtenerCatalogos: ObtenerCatalogosPublicacion;
}

const Contexto = createContext<DependenciasPublicar | null>(null);

export function DependenciasPublicarProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasPublicar;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasPublicar(): DependenciasPublicar {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error("Falta DependenciasPublicarProvider en la raíz de la app");
  }
  return dependencias;
}
