import { useEffect, useState } from "react";
import { useDependenciasNotificacionesOpcional } from "../DependenciasNotificaciones";

/**
 * Cantidad de avisos sin leer para la campana de la cabecera.
 * Devuelve null si no hay sesión, no hay proveedor o la consulta falla
 * (la campana se muestra sin número; no es un error para el usuario).
 */
export function useContadorNoLeidas(habilitado: boolean): number | null {
  const casos = useDependenciasNotificacionesOpcional();
  const [cantidad, setCantidad] = useState<number | null>(null);

  useEffect(() => {
    if (!habilitado || !casos) return;
    let vigente = true;
    void casos.contarNoLeidas.ejecutar().then((res) => {
      if (vigente) setCantidad(res.ok ? res.value : null);
    });
    return () => {
      vigente = false;
    };
  }, [habilitado, casos]);

  return habilitado && casos ? cantidad : null;
}
