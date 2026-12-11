import { useCallback, useEffect, useState } from "react";
import type { ListaDeseosRepository } from "../../domain/repositories/PublicacionesRepository";

export function useListaDeseos(
  repo: ListaDeseosRepository,
  publicacionId: string,
) {
  const [enLista, setEnLista] = useState(false);

  useEffect(() => {
    let activo = true;
    void repo.contiene(publicacionId).then((v) => activo && setEnLista(v));
    return () => {
      activo = false;
    };
  }, [repo, publicacionId]);

  const alternar = useCallback(async () => {
    setEnLista((v) => !v); // respuesta inmediata
    setEnLista(await repo.alternar(publicacionId));
  }, [repo, publicacionId]);

  return { enLista, alternar };
}
