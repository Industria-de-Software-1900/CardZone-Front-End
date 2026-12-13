import React, { createContext, ReactNode, useContext } from "react";
import type {
  ListarDeseos,
  MigrarDeseosLocales,
  QuitarDeseo,
} from "../application/CasosDeseos";

/** Casos de uso inyectados para la lista de deseos (DIP). */
export interface DependenciasDeseos {
  listar: ListarDeseos;
  quitar: QuitarDeseo;
  migrarLocales: MigrarDeseosLocales;
}

const Contexto = createContext<DependenciasDeseos | null>(null);

export function DependenciasDeseosProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasDeseos;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasDeseos(): DependenciasDeseos {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error("Falta DependenciasDeseosProvider en la raíz de la app");
  }
  return dependencias;
}
