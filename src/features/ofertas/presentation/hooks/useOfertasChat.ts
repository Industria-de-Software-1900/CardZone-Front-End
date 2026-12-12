import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AceptarOferta,
  Contraofertar,
  ListarOfertasDeConversacion,
  RechazarOferta,
} from "../../application/CasosOfertas";
import type { Oferta } from "../../domain/entities/Oferta";
import {
  mensajeDeFalloOferta,
  type OfertasFallo,
} from "../../domain/errors/OfertasFallo";

export type RespuestaOferta = "aceptar" | "rechazar" | "contraofertar";

export interface CasosOfertasChat {
  listarDeConversacion: ListarOfertasDeConversacion;
  aceptar: AceptarOferta;
  rechazar: RechazarOferta;
  contraofertar: Contraofertar;
}

/** Resultado para el modal: un error de monto se muestra bajo el campo. */
export type ResultadoRespuesta =
  { ok: true } | { ok: false; mensaje: string; delMonto: boolean };

/**
 * ViewModel de las ofertas de un chat. `suscribir` avisa cuando llega un mensaje de
 * oferta por el hub (cada cambio de estado publica uno) y entonces se recargan.
 * Cada oferta tiene su candado: dos toques seguidos no envían dos respuestas.
 */
export function useOfertasChat(
  conversacionId: string,
  casos: CasosOfertasChat,
  miId: string | null,
  suscribir: (alCambiar: () => void) => () => void,
) {
  const { listarDeConversacion, aceptar, rechazar, contraofertar } = casos;
  const [ofertas, setOfertas] = useState<ReadonlyMap<string, Oferta>>(
    new Map(),
  );
  /** Error de la última respuesta (aceptar, rechazar, contraofertar). */
  const [error, setError] = useState<string | null>(null);
  /** No se pudieron cargar las ofertas; el chat sigue funcionando y ofrece reintentar. */
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [enProceso, setEnProceso] = useState<ReadonlySet<string>>(new Set());
  const candados = useRef(new Set<string>());
  const montado = useRef(true);

  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
    };
  }, []);

  const aplicarCarga = useCallback(
    (r: Awaited<ReturnType<ListarOfertasDeConversacion["ejecutar"]>>) => {
      if (r.ok) {
        setOfertas(new Map(r.value.map((o) => [o.id, o])));
        setErrorCarga(null);
      } else if (r.error.tipo === "noEncontrada") {
        // Sin ofertas (o el servidor aún no publica la ruta): el chat queda igual.
        setErrorCarga(null);
      } else {
        setErrorCarga(mensajeDeFalloOferta(r.error));
      }
    },
    [],
  );

  const recargar = useCallback(async () => {
    const r = await listarDeConversacion.ejecutar(conversacionId);
    if (montado.current) aplicarCarga(r);
  }, [aplicarCarga, conversacionId, listarDeConversacion]);

  useEffect(() => {
    let vigente = true;
    void listarDeConversacion.ejecutar(conversacionId).then((r) => {
      if (vigente) aplicarCarga(r);
    });
    const dejar = suscribir(() => void recargar());
    return () => {
      vigente = false;
      dejar();
    };
  }, [aplicarCarga, conversacionId, listarDeConversacion, recargar, suscribir]);

  const guardar = useCallback((oferta: Oferta) => {
    setOfertas((previas) => new Map(previas).set(oferta.id, oferta));
  }, []);

  /** Un conflicto (otra parte respondió antes, venció…) trae el estado real. */
  const fallar = useCallback(
    (fallo: OfertasFallo): ResultadoRespuesta => {
      const mensaje = mensajeDeFalloOferta(fallo);
      if (fallo.tipo === "invalido") {
        return { ok: false, mensaje, delMonto: true };
      }
      if (fallo.tipo === "conflicto") void recargar();
      setError(mensaje);
      return { ok: false, mensaje, delMonto: false };
    },
    [recargar],
  );

  const responder = useCallback(
    async (
      oferta: Oferta,
      respuesta: RespuestaOferta,
      monto = "",
    ): Promise<ResultadoRespuesta> => {
      if (candados.current.has(oferta.id)) {
        return { ok: false, mensaje: "Procesando…", delMonto: false };
      }
      candados.current.add(oferta.id);
      setEnProceso(new Set(candados.current));
      setError(null);

      let r: Awaited<ReturnType<AceptarOferta["ejecutar"]>>;
      if (respuesta === "aceptar") r = await aceptar.ejecutar(oferta, miId);
      else if (respuesta === "rechazar") {
        r = await rechazar.ejecutar(oferta, miId);
      } else r = await contraofertar.ejecutar(oferta, miId, monto);

      candados.current.delete(oferta.id);
      if (!montado.current) return { ok: true };
      setEnProceso(new Set(candados.current));
      if (r.ok) {
        guardar(r.value);
        return { ok: true };
      }
      return fallar(r.error);
    },
    [aceptar, contraofertar, fallar, guardar, miId, rechazar],
  );

  return {
    ofertas,
    error,
    errorCarga,
    enProceso,
    responder,
    recargar,
  };
}

export type OfertasChatVM = ReturnType<typeof useOfertasChat>;
