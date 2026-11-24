import React, { createContext, ReactNode, useContext } from "react";
import type { CerrarSesion } from "../application/CerrarSesion";
import type { IniciarSesion } from "../application/IniciarSesion";
import type { ListarCiudades } from "../application/ListarCiudades";
import type { ObtenerSesion } from "../application/ObtenerSesion";
import type { RegistrarCuenta } from "../application/RegistrarCuenta";

export interface DependenciasAuth {
  registrarCuenta: RegistrarCuenta;
  iniciarSesion: IniciarSesion;
  cerrarSesion: CerrarSesion;
  obtenerSesion: ObtenerSesion;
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
