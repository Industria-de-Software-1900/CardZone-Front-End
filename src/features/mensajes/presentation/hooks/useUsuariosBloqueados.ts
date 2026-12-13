import { useCallback, useState } from "react";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import { mensajeDeFallo } from "../../domain/errors/MensajesFallo";
import type { DependenciasMensajes } from "../DependenciasMensajes";

/** ViewModel de «Usuarios bloqueados»: lista y desbloqueo. */
export function useUsuariosBloqueados(
  casos: Pick<DependenciasMensajes, "listarBloqueados" | "desbloquear">,
) {
  const consulta = useConsulta(
    useCallback(
      () => casos.listarBloqueados.ejecutar(),
      [casos.listarBloqueados],
    ),
  );
  const [quitados, setQuitados] = useState<Record<string, true>>({});
  const [procesando, setProcesando] = useState<Record<string, true>>({});
  const [errores, setErrores] = useState<Record<string, string>>({});

  const desbloquear = useCallback(
    async (usuarioId: string) => {
      if (procesando[usuarioId]) return;
      setProcesando((p) => ({ ...p, [usuarioId]: true }));
      setErrores((e) => {
        const copia = { ...e };
        delete copia[usuarioId];
        return copia;
      });
      const res = await casos.desbloquear.ejecutar(usuarioId);
      setProcesando((p) => {
        const copia = { ...p };
        delete copia[usuarioId];
        return copia;
      });
      if (res.ok) setQuitados((q) => ({ ...q, [usuarioId]: true }));
      else
        setErrores((e) => ({ ...e, [usuarioId]: mensajeDeFallo(res.error) }));
    },
    [casos.desbloquear, procesando],
  );

  return {
    cargando: consulta.cargando,
    error: consulta.error,
    items: (consulta.datos ?? []).filter((u) => !quitados[u.id]),
    procesando,
    errores,
    recargar: consulta.recargar,
    desbloquear,
  };
}
