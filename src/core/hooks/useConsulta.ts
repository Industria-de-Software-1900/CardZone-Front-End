import { useCallback, useEffect, useState } from "react";
import type { Result } from "../result/Result";

interface Respuesta<T, E> {
  consultar: () => Promise<Result<T, E>>;
  version: number;
  datos: T | null;
  error: E | null;
}

/**
 * Ejecuta una consulta al montar y cada vez que cambia `consultar` (memorízala con useCallback).
 * `cargando` se deriva: es true mientras la última respuesta no corresponda a la consulta actual,
 * así las respuestas obsoletas nunca se muestran.
 */
export function useConsulta<T, E>(consultar: () => Promise<Result<T, E>>) {
  const [version, setVersion] = useState(0);
  const [respuesta, setRespuesta] = useState<Respuesta<T, E> | null>(null);

  useEffect(() => {
    let activa = true;
    void consultar().then((r) => {
      if (!activa) return;
      setRespuesta({
        consultar,
        version,
        datos: r.ok ? r.value : null,
        error: r.ok ? null : r.error,
      });
    });
    return () => {
      activa = false;
    };
  }, [consultar, version]);

  const vigente =
    respuesta?.consultar === consultar && respuesta.version === version
      ? respuesta
      : null;

  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  return {
    cargando: vigente === null,
    datos: vigente?.datos ?? null,
    error: vigente?.error ?? null,
    recargar,
  };
}
