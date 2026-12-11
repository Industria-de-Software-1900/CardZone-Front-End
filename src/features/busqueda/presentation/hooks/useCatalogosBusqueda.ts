import { useCallback, useEffect, useState } from "react";
import type { ObtenerCatalogosBusqueda } from "../../application/ObtenerCatalogosBusqueda";
import type { CatalogosBusqueda } from "../../domain/entities/CatalogosBusqueda";
import { mensajeDeFallo } from "./mensajeDeFallo";

interface Carga {
  /** Intento al que pertenece este resultado. */
  intento: number;
  catalogos?: CatalogosBusqueda;
  error?: string;
}

/** Carga las opciones del panel de filtros desde el backend, con reintento. */
export function useCatalogosBusqueda(obtener: ObtenerCatalogosBusqueda) {
  const [intento, setIntento] = useState(0);
  const [carga, setCarga] = useState<Carga | null>(null);
  // Si ya hubo una carga buena se conserva mientras se reintenta.
  const [ultimos, setUltimos] = useState<CatalogosBusqueda>();

  useEffect(() => {
    let vigente = true;
    void obtener.ejecutar().then((resultado) => {
      if (!vigente) return;
      if (resultado.ok) {
        setUltimos(resultado.value);
        setCarga({ intento, catalogos: resultado.value });
      } else {
        setCarga({ intento, error: mensajeDeFallo(resultado.error) });
      }
    });
    return () => {
      vigente = false;
    };
  }, [obtener, intento]);

  const reintentar = useCallback(() => setIntento((n) => n + 1), []);
  const actual = carga?.intento === intento ? carga : null;

  return {
    catalogos: actual?.catalogos ?? ultimos,
    cargando: actual === null,
    error: actual?.error,
    reintentar,
  };
}
