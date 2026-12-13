import React, { createContext, type ReactNode, useContext } from "react";
import type {
  CalificarPedido,
  ListarResenas,
} from "../application/CasosResenas";

export interface DependenciasResenas {
  calificarPedido: CalificarPedido;
  listarResenas: ListarResenas;
}

const Contexto = createContext<DependenciasResenas | null>(null);

export function DependenciasResenasProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasResenas;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasResenas(): DependenciasResenas {
  const valor = useContext(Contexto);
  if (!valor)
    throw new Error(
      "useDependenciasResenas debe usarse dentro de DependenciasResenasProvider",
    );
  return valor;
}
