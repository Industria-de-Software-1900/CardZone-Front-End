import React, { createContext, ReactNode, useContext } from "react";
import type { BuscarPublicaciones } from "../application/BuscarPublicaciones";
import type { ObtenerCatalogosBusqueda } from "../application/ObtenerCatalogosBusqueda";

/** Casos de uso inyectados para la búsqueda (DIP). */
export interface DependenciasBusqueda {
  buscarPublicaciones: BuscarPublicaciones;
  obtenerCatalogosBusqueda: ObtenerCatalogosBusqueda;
}

const Contexto = createContext<DependenciasBusqueda | null>(null);

export function DependenciasBusquedaProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasBusqueda;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasBusqueda(): DependenciasBusqueda {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error("Falta DependenciasBusquedaProvider en la raíz de la app");
  }
  return dependencias;
}
