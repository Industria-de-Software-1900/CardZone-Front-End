import React, { createContext, type ReactNode, useContext } from "react";
import type { Camara } from "../../publicar/application/Camara";
import type {
  ActualizarPerfil,
  CambiarFotoPerfil,
  ConfirmarCodigoVerificacion,
  ConsultarEstadoVerificacion,
  EnviarCodigoVerificacion,
  ObtenerPerfil,
  RestablecerContrasena,
  SolicitarRecuperacion,
} from "../application/CasosCuenta";

export interface DependenciasCuenta {
  consultarEstado: ConsultarEstadoVerificacion;
  enviarCodigo: EnviarCodigoVerificacion;
  confirmarCodigo: ConfirmarCodigoVerificacion;
  solicitarRecuperacion: SolicitarRecuperacion;
  restablecerContrasena: RestablecerContrasena;
  obtenerPerfil: ObtenerPerfil;
  actualizarPerfil: ActualizarPerfil;
  cambiarFoto: CambiarFotoPerfil;
  camara: Camara;
}

const Contexto = createContext<DependenciasCuenta | null>(null);

export function DependenciasCuentaProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasCuenta;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasCuenta(): DependenciasCuenta {
  const valor = useContext(Contexto);
  if (!valor)
    throw new Error(
      "useDependenciasCuenta debe usarse dentro de DependenciasCuentaProvider",
    );
  return valor;
}

/** Para guardas opcionales: pantallas que también se prueban sin este provider. */
export function useDependenciasCuentaOpcional(): DependenciasCuenta | null {
  return useContext(Contexto);
}
