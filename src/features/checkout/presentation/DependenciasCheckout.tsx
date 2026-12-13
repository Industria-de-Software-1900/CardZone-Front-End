import React, { createContext, ReactNode, useContext } from "react";
import type { ObtenerDetallePublicacion } from "../../catalog/application/ConsultasPublicaciones";
import type {
  CrearPedido,
  ObtenerOfertaParaPago,
} from "../application/CrearPedido";

export interface DependenciasCheckout {
  crearPedido: CrearPedido;
  /** Oferta aceptada que se paga (HU-07.2). */
  obtenerOferta: ObtenerOfertaParaPago;
  /** Resumen del artículo (catálogo). */
  obtenerDetalle: ObtenerDetallePublicacion;
}

const Contexto = createContext<DependenciasCheckout | null>(null);

export function DependenciasCheckoutProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasCheckout;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasCheckout(): DependenciasCheckout {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error("Falta DependenciasCheckoutProvider en la raíz de la app");
  }
  return dependencias;
}
