import React, { createContext, ReactNode, useContext } from "react";
import type {
  AceptarOferta,
  Contraofertar,
  HacerOferta,
  ListarOfertasDeConversacion,
  RechazarOferta,
} from "../application/CasosOfertas";

/** Casos de uso inyectados para las ofertas (DIP). */
export interface DependenciasOfertas {
  hacerOferta: HacerOferta;
  listarDeConversacion: ListarOfertasDeConversacion;
  aceptar: AceptarOferta;
  rechazar: RechazarOferta;
  contraofertar: Contraofertar;
}

const Contexto = createContext<DependenciasOfertas | null>(null);

export function DependenciasOfertasProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasOfertas;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasOfertas(): DependenciasOfertas {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error("Falta DependenciasOfertasProvider en la raíz de la app");
  }
  return dependencias;
}
