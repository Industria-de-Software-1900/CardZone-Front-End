import { useCallback, useState } from "react";
import type { VerificacionArticulo } from "../../../../core/verificacion/estadoVerificacion";
import type { SolicitarVerificacion } from "../../application/CasosVerificacion";
import { mensajeVerificacionFallo } from "../mensajesVerificacion";

interface EstadoLocal {
  verificacion?: VerificacionArticulo;
  enCurso: boolean;
  error?: string;
}

/**
 * Botón "Solicitar verificación" de cada anuncio: guarda el estado devuelto
 * por el backend sin recargar la lista.
 */
export function useSolicitarVerificacion(solicitar: SolicitarVerificacion) {
  const [porId, setPorId] = useState<Record<string, EstadoLocal>>({});
  const [sesionExpirada, setSesionExpirada] = useState(false);

  const estadoDe = useCallback(
    (id: string, delServidor: VerificacionArticulo | null) => {
      const local = porId[id];
      return {
        verificacion: local?.verificacion ?? delServidor,
        enCurso: local?.enCurso ?? false,
        error: local?.error,
      };
    },
    [porId],
  );

  const solicitarPara = useCallback(
    async (id: string) => {
      if (porId[id]?.enCurso) return;
      setPorId((p) => ({
        ...p,
        [id]: { ...p[id], enCurso: true, error: undefined },
      }));
      const r = await solicitar.ejecutar(id);
      if (!r.ok && r.error.tipo === "sesion") setSesionExpirada(true);
      setPorId((p) => ({
        ...p,
        [id]: r.ok
          ? { verificacion: r.value, enCurso: false }
          : {
              ...p[id],
              enCurso: false,
              error: mensajeVerificacionFallo(r.error),
            },
      }));
    },
    [porId, solicitar],
  );

  return { estadoDe, solicitar: solicitarPara, sesionExpirada };
}
