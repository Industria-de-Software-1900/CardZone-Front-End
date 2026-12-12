import { useCallback, useEffect, useRef, useState } from "react";
import type { Result } from "../result/Result";
import { hayMasPaginas, type Pagina } from "./Pagina";

interface Estado<T, E> {
  /** Consulta a la que pertenecen estos resultados. */
  clave: string;
  items: T[];
  ultimaPagina: Pagina<T> | null;
  cargandoMas: boolean;
  error: E | null;
}

/**
 * Lista paginada con scroll infinito.
 * - `clave` identifica la consulta: al cambiar, reinicia en la página 1.
 * - `cargar` debe memorizarse con useCallback y cambiar junto con `clave`.
 * Las respuestas de consultas anteriores se descartan.
 */
export function usePaginado<T, E>(
  clave: string,
  cargar: (pagina: number) => Promise<Result<Pagina<T>, E>>,
) {
  const [estado, setEstado] = useState<Estado<T, E> | null>(null);
  const [version, setVersion] = useState(0);
  const solicitud = useRef(0);

  // Página 1.
  useEffect(() => {
    const id = ++solicitud.current;
    void cargar(1).then((r) => {
      if (id !== solicitud.current) return;
      setEstado({
        clave,
        items: r.ok ? r.value.items : [],
        ultimaPagina: r.ok ? r.value : null,
        cargandoMas: false,
        error: r.ok ? null : r.error,
      });
    });
  }, [cargar, clave, version]);

  const actual = estado?.clave === clave ? estado : null;
  const hayMas = actual?.ultimaPagina
    ? hayMasPaginas(actual.ultimaPagina)
    : false;

  const siguientePagina = useCallback(() => {
    if (!actual?.ultimaPagina || actual.cargandoMas) return;
    const id = solicitud.current;
    setEstado({ ...actual, cargandoMas: true, error: null });
    void cargar(actual.ultimaPagina.pagina + 1).then((r) => {
      if (id !== solicitud.current) return;
      setEstado((prev) =>
        prev?.clave !== clave
          ? prev
          : r.ok
            ? {
                ...prev,
                items: [...prev.items, ...r.value.items],
                ultimaPagina: r.value,
                cargandoMas: false,
              }
            : { ...prev, cargandoMas: false, error: r.error },
      );
    });
  }, [actual, cargar, clave]);

  const cargarMas = useCallback(() => {
    if (actual && !actual.error && hayMas) siguientePagina();
  }, [actual, hayMas, siguientePagina]);

  const reintentar = useCallback(() => {
    if (actual?.items.length) {
      siguientePagina();
    } else {
      setEstado(null);
      setVersion((v) => v + 1);
    }
  }, [actual, siguientePagina]);

  return {
    items: actual?.items ?? [],
    total: actual?.ultimaPagina?.total ?? 0,
    cargando: actual === null,
    cargandoMas: actual?.cargandoMas ?? false,
    error: actual?.error ?? null,
    hayMas,
    cargarMas,
    reintentar,
  };
}
