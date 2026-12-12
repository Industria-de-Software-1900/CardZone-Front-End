import React, { createContext, ReactNode, useContext } from "react";
import type { EliminarPublicacion } from "../application/EliminarPublicacion";
import type { ListarMisPublicaciones } from "../application/ListarMisPublicaciones";
import type { PausarPublicacion } from "../application/PausarPublicacion";
import type { ReactivarPublicacion } from "../application/ReactivarPublicacion";

/** Casos de uso inyectados para «Mis publicaciones» (DIP). */
export interface DependenciasMisPublicaciones {
  listar: ListarMisPublicaciones;
  pausar: PausarPublicacion;
  reactivar: ReactivarPublicacion;
  eliminar: EliminarPublicacion;
}

const Contexto = createContext<DependenciasMisPublicaciones | null>(null);

export function DependenciasMisPublicacionesProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasMisPublicaciones;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasMisPublicaciones(): DependenciasMisPublicaciones {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error(
      "Falta DependenciasMisPublicacionesProvider en la raíz de la app",
    );
  }
  return dependencias;
}
