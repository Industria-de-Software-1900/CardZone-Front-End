import React, { createContext, ReactNode, useContext } from "react";
import type { ListarCiudades } from "../application/ListarCiudades";
import type { RegistrarCuenta } from "../application/RegistrarCuenta";
import type { IniciarSesion } from "../application/IniciarSesion";
import type { CerrarSesion } from "../application/CerrarSesion";
import type { RenovarSesion } from "../application/RenovarSesion";
import type { TokenStorage } from "../../../core/storage/TokenStorage";
import type { HttpClient } from "../../../core/http/HttpClient";

/**
 * Casos de uso y dependencias inyectadas para autenticación.
 * Cumple con DIP (inversión de dependencias) e ISP (segregación de interfaces).
 */
export interface DependenciasAuth {
  registrarCuenta: RegistrarCuenta;
  listarCiudades: ListarCiudades;
  iniciarSesion: IniciarSesion;
  cerrarSesion: CerrarSesion;
  renovarSesion: RenovarSesion;
  tokenStorage: TokenStorage;
  http: HttpClient;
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
