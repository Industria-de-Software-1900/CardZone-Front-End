import React, { createContext, ReactNode, useContext } from "react";
import type { ListarCiudades } from "../../auth/application/ListarCiudades";
import type {
  BuscarPublicaciones,
  ObtenerDetallePublicacion,
  ObtenerOpcionesFiltro,
  ObtenerPortada,
  ObtenerPublicacionesSimilares,
} from "../application/ConsultasPublicaciones";
import type { ListaDeseosRepository } from "../domain/repositories/PublicacionesRepository";

export interface DependenciasCatalogo {
  obtenerPortada: ObtenerPortada;
  buscarPublicaciones: BuscarPublicaciones;
  obtenerDetalle: ObtenerDetallePublicacion;
  obtenerSimilares: ObtenerPublicacionesSimilares;
  obtenerOpcionesFiltro: ObtenerOpcionesFiltro;
  listarCiudades: ListarCiudades;
  listaDeseos: ListaDeseosRepository;
}

const Contexto = createContext<DependenciasCatalogo | null>(null);

export function DependenciasCatalogoProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasCatalogo;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasCatalogo(): DependenciasCatalogo {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error("Falta DependenciasCatalogoProvider en la raíz de la app");
  }
  return dependencias;
}
