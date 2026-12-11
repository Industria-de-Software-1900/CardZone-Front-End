import { useCallback, useEffect, useState } from "react";
import type { ObtenerPortada } from "../../application/ObtenerPortada";
import type { SeccionPortada } from "../../domain/entities/Portada";

interface Carga {
  intento: number;
  secciones: SeccionPortada[];
  error?: string;
}

/** ViewModel de la portada: carga las secciones y permite reintentar. */
export function usePortada(obtenerPortada: ObtenerPortada) {
  const [intento, setIntento] = useState(0);
  const [carga, setCarga] = useState<Carga | null>(null);

  useEffect(() => {
    let vigente = true;
    void obtenerPortada.ejecutar().then((resultado) => {
      if (!vigente) return;
      setCarga(
        resultado.ok
          ? { intento, secciones: resultado.value }
          : {
              intento,
              secciones: [],
              error:
                resultado.error.tipo === "red"
                  ? "Sin conexión con el servidor. Revise su internet e intente de nuevo."
                  : "No se pudo cargar la portada. Intente de nuevo.",
            },
      );
    });
    return () => {
      vigente = false;
    };
  }, [obtenerPortada, intento]);

  const reintentar = useCallback(() => setIntento((n) => n + 1), []);
  const actual = carga?.intento === intento ? carga : null;
  const secciones = actual?.secciones ?? carga?.secciones ?? [];
  const conAnuncios = secciones.filter((s) => s.anuncios.length > 0 || s.fallo);

  return {
    cargando: actual === null,
    error: actual?.error,
    /** Las secciones sin anuncios se ocultan; las que fallaron se conservan para mostrar su error. */
    secciones: conAnuncios,
    /** Cargó bien pero no hay ningún anuncio en ninguna categoría. */
    vacia: actual !== null && !actual.error && conAnuncios.length === 0,
    reintentar,
  };
}
