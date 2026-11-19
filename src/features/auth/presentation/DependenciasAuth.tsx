import React, { createContext, ReactNode, useContext } from "react";
import type { ListarCiudades } from "../application/ListarCiudades";
import type { RegistrarCuenta } from "../application/RegistrarCuenta";

/**
 * Casos de uso que necesita la presentación de auth. Se inyectan desde la raíz de la app
 * (src/di), así las pantallas dependen de abstracciones y se pueden probar con falsos.
 */
export interface DependenciasAuth {
  registrarCuenta: RegistrarCuenta;
  listarCiudades: ListarCiudades;
}

const Contexto = createContext<DependenciasAuth | null>(null);

export function DependenciasAuthProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasAuth;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasAuth(): DependenciasAuth {
  const dependencias = useContext(Contexto);
  if (!dependencias)
    throw new Error("Falta DependenciasAuthProvider en la raíz de la app");
  return dependencias;
}
