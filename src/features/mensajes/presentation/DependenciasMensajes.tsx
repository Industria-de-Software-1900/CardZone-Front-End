import React, { createContext, ReactNode, useContext } from "react";
import type {
  BloquearUsuario,
  DesbloquearUsuario,
  ListarBloqueados,
} from "../application/CasosBloqueos";
import type {
  AbrirConversacionDeAnuncio,
  CargarConversacion,
  EnviarMensajeFoto,
  EnviarMensajeTexto,
  ListarConversaciones,
  MarcarConversacionLeida,
} from "../application/CasosMensajes";
import type { Camara } from "../../publicar/application/Camara";
import type { ConexionChat } from "../domain/repositories/ConexionChat";

/** Casos de uso y puertos inyectados para los mensajes (DIP). */
export interface DependenciasMensajes {
  conexion: ConexionChat;
  camara: Camara;
  listar: ListarConversaciones;
  abrirDeAnuncio: AbrirConversacionDeAnuncio;
  cargar: CargarConversacion;
  marcarLeida: MarcarConversacionLeida;
  enviarTexto: EnviarMensajeTexto;
  enviarFoto: EnviarMensajeFoto;
  listarBloqueados: ListarBloqueados;
  bloquear: BloquearUsuario;
  desbloquear: DesbloquearUsuario;
}

const Contexto = createContext<DependenciasMensajes | null>(null);

export function DependenciasMensajesProvider({
  dependencias,
  children,
}: {
  dependencias: DependenciasMensajes;
  children: ReactNode;
}) {
  return <Contexto.Provider value={dependencias}>{children}</Contexto.Provider>;
}

export function useDependenciasMensajes(): DependenciasMensajes {
  const dependencias = useContext(Contexto);
  if (!dependencias) {
    throw new Error("Falta DependenciasMensajesProvider en la raíz de la app");
  }
  return dependencias;
}
