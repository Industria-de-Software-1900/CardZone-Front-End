import React, { createContext, type ReactNode, useContext } from "react";
import type {
  ActualizarPrecio,
  ListarPrecios,
  ObtenerNombresAdministradores,
} from "../application/CasosPrecios";

export interface DependenciasAdmin {
  listarPrecios: ListarPrecios;
  actualizarPrecio: ActualizarPrecio;
  nombresAdministradores: ObtenerNombresAdministradores;
}

const Contexto = createContext<DependenciasAdmin | null>(null);

export function DependenciasAdminProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasAdmin;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasAdmin(): DependenciasAdmin {
  const valor = useContext(Contexto);
  if (!valor)
    throw new Error(
      "useDependenciasAdmin debe usarse dentro de DependenciasAdminProvider",
    );
  return valor;
}
