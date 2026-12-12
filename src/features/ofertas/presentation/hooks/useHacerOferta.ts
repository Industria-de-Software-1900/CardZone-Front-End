import { useCallback, useEffect, useRef, useState } from "react";
import type { HacerOferta } from "../../application/CasosOfertas";
import { mensajeDeFalloOferta } from "../../domain/errors/OfertasFallo";
import { validarMontoOferta } from "../../domain/validation/reglasOferta";

export const MENSAJE_OFERTA_ENVIADA = "Su oferta ha sido enviada con éxito";

/**
 * ViewModel del formulario "Hacer oferta": valida al salir del campo y al enviar,
 * bloquea el doble envío y devuelve la conversación donde quedó la oferta.
 */
export function useHacerOferta(
  hacerOferta: HacerOferta,
  publicacionId: string,
  precioPublicado: number,
) {
  const [monto, setMonto] = useState("");
  const [errorMonto, setErrorMonto] = useState<string | null>(null);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  /** Conversación de la oferta enviada (o de la que ya estaba en curso). */
  const [conversacionId, setConversacionId] = useState<string | null>(null);
  const [enviada, setEnviada] = useState(false);
  const [sesionExpirada, setSesionExpirada] = useState(false);
  const enCurso = useRef(false);
  const montado = useRef(true);

  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
    };
  }, []);

  const validar = useCallback(
    (valor: string) => {
      const r = validarMontoOferta(valor, { precioPublicado });
      setErrorMonto(r.ok ? null : r.mensaje);
      return r.ok;
    },
    [precioPublicado],
  );

  const cambiarMonto = useCallback(
    (valor: string) => {
      setMonto(valor);
      setErrorGeneral(null);
      // Tras un error, se revalida mientras escribe para que el aviso desaparezca a tiempo.
      if (errorMonto) validar(valor);
    },
    [errorMonto, validar],
  );

  const alSalir = useCallback(() => {
    if (monto.trim() !== "") validar(monto);
  }, [monto, validar]);

  const enviar = useCallback(async () => {
    if (enCurso.current || enviada) return;
    setErrorGeneral(null);
    if (!validar(monto)) return;
    enCurso.current = true;
    setEnviando(true);
    const r = await hacerOferta.ejecutar({
      publicacionId,
      precioPublicado,
      monto,
    });
    enCurso.current = false;
    if (!montado.current) return;
    setEnviando(false);
    if (r.ok) {
      setConversacionId(r.value.conversacionId);
      setEnviada(true);
      return;
    }
    if (r.error.tipo === "invalido") {
      setErrorMonto(r.error.mensaje);
      return;
    }
    if (r.error.tipo === "sesion") setSesionExpirada(true);
    if (r.error.tipo === "conflicto" && r.error.conversacionId) {
      setConversacionId(r.error.conversacionId);
    }
    setErrorGeneral(mensajeDeFalloOferta(r.error));
  }, [enviada, hacerOferta, monto, precioPublicado, publicacionId, validar]);

  const reiniciar = useCallback(() => {
    setMonto("");
    setErrorMonto(null);
    setErrorGeneral(null);
    setConversacionId(null);
    setEnviada(false);
    setSesionExpirada(false);
  }, []);

  return {
    monto,
    errorMonto,
    errorGeneral,
    enviando,
    enviada,
    conversacionId,
    sesionExpirada,
    cambiarMonto,
    alSalir,
    enviar,
    reiniciar,
  };
}

export type HacerOfertaVM = ReturnType<typeof useHacerOferta>;
