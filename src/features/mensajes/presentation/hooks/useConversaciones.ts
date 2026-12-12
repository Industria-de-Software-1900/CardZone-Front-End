import { useCallback, useEffect } from "react";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import type { ConexionChat } from "../../domain/repositories/ConexionChat";
import type { ListarConversaciones } from "../../application/CasosMensajes";

/** ViewModel de la lista: carga las conversaciones y las refresca cuando llega un mensaje. */
export function useConversaciones(
  listar: ListarConversaciones,
  conexion: ConexionChat,
) {
  const consulta = useConsulta(useCallback(() => listar.ejecutar(), [listar]));
  const { recargar } = consulta;

  useEffect(() => {
    void conexion.conectar();
    return conexion.alRecibir(() => recargar());
  }, [conexion, recargar]);

  return consulta;
}
