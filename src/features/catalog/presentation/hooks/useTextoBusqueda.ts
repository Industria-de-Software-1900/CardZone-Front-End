import { useEffect, useRef, useState } from "react";
import { useDebounce } from "../../../../core/hooks/useDebounce";
import type { FiltrosBusqueda } from "../../domain/entities/FiltrosBusqueda";

export const ESPERA_BUSQUEDA_MS = 300;

/**
 * Texto del campo de búsqueda sincronizado con `filtros.q` (que vive en la ruta/URL):
 * - Al escribir, aplica `q` solo tras 300 ms sin teclear.
 * - Si `q` cambia desde fuera (URL compartida, botón atrás, Limpiar), actualiza el campo.
 * - Cambiar otros filtros no reaplica un texto viejo.
 */
export function useTextoBusqueda(
  filtros: FiltrosBusqueda,
  aplicar: (filtros: FiltrosBusqueda) => void,
) {
  const [texto, setTexto] = useState(filtros.q);
  const textoDemorado = useDebounce(texto, ESPERA_BUSQUEDA_MS);
  const ultimoQEnviado = useRef(filtros.q);
  const demoradoPrevio = useRef(textoDemorado);

  useEffect(() => {
    // Solo reacciona cuando el usuario terminó de escribir, no a cambios de otros filtros.
    if (textoDemorado === demoradoPrevio.current) return;
    demoradoPrevio.current = textoDemorado;
    const q = textoDemorado.trim();
    if (q === filtros.q) return;
    ultimoQEnviado.current = q;
    aplicar({ ...filtros, q });
  }, [textoDemorado, filtros, aplicar]);

  useEffect(() => {
    if (filtros.q !== ultimoQEnviado.current) {
      ultimoQEnviado.current = filtros.q;
      setTexto(filtros.q);
    }
  }, [filtros.q]);

  return [texto, setTexto] as const;
}
