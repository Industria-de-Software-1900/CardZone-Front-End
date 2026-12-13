import React, { createContext, ReactNode, useContext } from "react";
import type {
  CambiarEstadoAlerta,
  CrearAlerta,
  EliminarAlerta,
  ListarAlertas,
  ObtenerOpcionesAlerta,
} from "../application/CasosAlertas";

/** Casos de uso inyectados para las alertas de búsqueda (DIP). */
export interface DependenciasAlertas {
  listar: ListarAlertas;
  crear: CrearAlerta;
  cambiarEstado: CambiarEstadoAlerta;
  eliminar: EliminarAlerta;
  obtenerOpciones: ObtenerOpcionesAlerta;
}

const Contexto = createContext<DependenciasAlertas | null>(null);

export function DependenciasAlertasProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasAlertas;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasAlertas(): DependenciasAlertas {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error("Falta DependenciasAlertasProvider en la raíz de la app");
  }
  return dependencias;
}
