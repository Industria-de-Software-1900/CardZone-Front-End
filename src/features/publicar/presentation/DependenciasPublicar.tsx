import React, { createContext, ReactNode, useContext } from "react";
import type { Camara } from "../application/Camara";
import type { EditarPublicacion } from "../application/EditarPublicacion";
import type { ObtenerPublicacionParaEditar } from "../application/ObtenerPublicacionParaEditar";
import type { ObtenerCatalogosPublicacion } from "../application/ObtenerCatalogosPublicacion";
import type { PublicarArticulo } from "../application/PublicarArticulo";
import type { SubirFotoPublicacion } from "../application/SubirFotoPublicacion";

/**
 * Casos de uso inyectados para el flujo de publicación (DIP).
 */
export interface DependenciasPublicar {
  obtenerCatalogos: ObtenerCatalogosPublicacion;
  subirFoto: SubirFotoPublicacion;
  publicarArticulo: PublicarArticulo;
  obtenerParaEditar: ObtenerPublicacionParaEditar;
  editarPublicacion: EditarPublicacion;
  camara: Camara;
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
