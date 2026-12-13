import { useCallback, useState } from "react";
import { usePaginado } from "../../../../core/paginacion/usePaginado";
import {
  mensajeResenaFallo,
  type Resena,
  type ResenaFallo,
} from "../../domain/Resena";
import type { DependenciasResenas } from "../DependenciasResenas";

/** Formulario de calificación de un pedido completado (HU-08.1). */
export function useCalificarPedido(
  deps: Pick<DependenciasResenas, "calificarPedido">,
  pedidoId: string,
) {
  const [estrellas, setEstrellas] = useState(0);
  const [comentario, setComentario] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enviar = async () => {
    if (enviando || enviado) return;
    setEnviando(true);
    setError(null);
    const r = await deps.calificarPedido.ejecutar(
      pedidoId,
      estrellas,
      comentario,
    );
    setEnviando(false);
    // Si ya lo había calificado (409), el formulario se cierra igual.
    if (r.ok || r.error.tipo === "ya-calificado") {
      setEnviado(true);
      if (!r.ok) setError(mensajeResenaFallo(r.error));
      return;
    }
    setError(mensajeResenaFallo(r.error));
  };

  return {
    estrellas,
    elegirEstrellas: (n: number) => {
      setEstrellas(n);
      setError(null);
    },
    comentario,
    setComentario,
    enviando,
    enviado,
    error,
    enviar,
  };
}

/** Reseñas recibidas por un usuario, paginadas. */
export function useResenasUsuario(
  deps: Pick<DependenciasResenas, "listarResenas">,
  usuarioId: string,
) {
  const lista = usePaginado<Resena, ResenaFallo>(
    `resenas:${usuarioId}`,
    useCallback(
      (pagina: number) => deps.listarResenas.ejecutar(usuarioId, pagina),
      [deps, usuarioId],
    ),
  );
  return {
    ...lista,
    mensajeError: lista.error ? mensajeResenaFallo(lista.error) : null,
  };
}
