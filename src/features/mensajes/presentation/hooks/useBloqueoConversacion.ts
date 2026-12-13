import { useCallback, useState } from "react";
import type { BloqueoConversacion } from "../../domain/entities/Conversacion";
import { mensajeDeFallo } from "../../domain/errors/MensajesFallo";
import type { DependenciasMensajes } from "../DependenciasMensajes";

/**
 * ViewModel del bloqueo dentro de un chat (HU-07.3): parte del estado que trae la
 * conversación y lo cambia al bloquear o desbloquear. El servidor tiene la última palabra.
 */
export function useBloqueoConversacion(
  casos: Pick<DependenciasMensajes, "bloquear" | "desbloquear">,
  interlocutorId: string,
  inicial: BloqueoConversacion,
) {
  const [cambiado, setCambiado] = useState<BloqueoConversacion | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sesionExpirada, setSesionExpirada] = useState(false);
  const bloqueo = cambiado ?? inicial;

  const cambiar = useCallback(
    async (
      caso: typeof casos.bloquear | typeof casos.desbloquear,
      nuevo: BloqueoConversacion,
    ) => {
      if (procesando) return false;
      setProcesando(true);
      setError(null);
      const res = await caso.ejecutar(interlocutorId);
      setProcesando(false);
      if (res.ok) {
        setCambiado(nuevo);
        return true;
      }
      if (res.error.tipo === "sesion") setSesionExpirada(true);
      setError(mensajeDeFallo(res.error));
      return false;
    },
    [interlocutorId, procesando],
  );

  return {
    bloqueo,
    procesando,
    error,
    sesionExpirada,
    bloquear: () => cambiar(casos.bloquear, "yo"),
    desbloquear: () => cambiar(casos.desbloquear, "ninguno"),
  };
}
