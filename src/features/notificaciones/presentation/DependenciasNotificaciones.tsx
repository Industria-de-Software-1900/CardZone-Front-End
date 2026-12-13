import React, { createContext, ReactNode, useContext } from "react";
import type {
  ActualizarPreferenciasNotificacion,
  ContarNoLeidas,
  LeerTodasNotificaciones,
  ListarNotificaciones,
  MarcarNotificacionLeida,
  ObtenerPreferenciasNotificacion,
} from "../application/CasosNotificaciones";

/** Casos de uso inyectados para los avisos de la cuenta (DIP). */
export interface DependenciasNotificaciones {
  listar: ListarNotificaciones;
  contarNoLeidas: ContarNoLeidas;
  marcarLeida: MarcarNotificacionLeida;
  leerTodas: LeerTodasNotificaciones;
  obtenerPreferencias: ObtenerPreferenciasNotificacion;
  actualizarPreferencias: ActualizarPreferenciasNotificacion;
}

const Contexto = createContext<DependenciasNotificaciones | null>(null);

export function DependenciasNotificacionesProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasNotificaciones;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasNotificaciones(): DependenciasNotificaciones {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error(
      "Falta DependenciasNotificacionesProvider en la raíz de la app",
    );
  }
  return dependencias;
}

/** Igual que la anterior, pero devuelve null si no hay proveedor (p. ej. en pruebas de otras pantallas). */
export function useDependenciasNotificacionesOpcional(): DependenciasNotificaciones | null {
  return useContext(Contexto);
}
