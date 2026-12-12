import { useCallback, useMemo, useState } from "react";
import { useStore } from "zustand";
import type { StoreApi } from "zustand/vanilla";
import type { EstadoBorradorPublicacion } from "../../application/BorradorPublicacionStore";
import type {
  DatosCartaPaso1,
  DatosVideojuegoPaso1,
} from "../../domain/entities/BorradorPublicacion";
import type { CategoriaArticulo } from "../../domain/entities/CatalogosPublicacion";
import {
  esPaso1Completo,
  validarPaso1,
  type CampoPaso1,
  type ErroresPaso1,
} from "../../domain/validation/reglasPaso1";
import { borradorPublicacionStore } from "../../infrastructure/store/useBorradorPublicacionStore";

/**
 * Hook de presentación para el Paso 1 de publicación.
 * Orquesta el borrador en memoria y las reglas de validación por categoría.
 */
export function usePublicarPaso1(
  store: StoreApi<EstadoBorradorPublicacion> = borradorPublicacionStore,
) {
  const {
    borrador,
    edicion,
    cambiarCategoria,
    actualizarCarta,
    actualizarVideojuego,
  } = useStore(store);

  const [tocados, setTocados] = useState<Partial<Record<CampoPaso1, boolean>>>(
    {},
  );

  const erroresCompletos = useMemo(() => validarPaso1(borrador), [borrador]);
  const esValido = useMemo(() => esPaso1Completo(borrador), [borrador]);

  const erroresVisibles = useMemo<ErroresPaso1>(() => {
    const visibles: ErroresPaso1 = {};
    for (const [campo, mensaje] of Object.entries(erroresCompletos)) {
      if (tocados[campo as CampoPaso1] && mensaje) {
        visibles[campo as CampoPaso1] = mensaje;
      }
    }
    return visibles;
  }, [erroresCompletos, tocados]);

  const marcarTocado = useCallback((campo: CampoPaso1) => {
    setTocados((prev) => (prev[campo] ? prev : { ...prev, [campo]: true }));
  }, []);

  const seleccionarCategoria = useCallback(
    (categoria: CategoriaArticulo) => {
      cambiarCategoria(categoria);
      setTocados({});
    },
    [cambiarCategoria],
  );

  const cambiarCarta = useCallback(
    <K extends keyof DatosCartaPaso1>(campo: K, valor: DatosCartaPaso1[K]) => {
      actualizarCarta(campo, valor);
    },
    [actualizarCarta],
  );

  const cambiarVideojuego = useCallback(
    <K extends keyof DatosVideojuegoPaso1>(
      campo: K,
      valor: DatosVideojuegoPaso1[K],
    ) => {
      actualizarVideojuego(campo, valor);
    },
    [actualizarVideojuego],
  );

  return {
    borrador,
    /** Se edita un anuncio: la categoría no se puede cambiar. */
    editando: edicion !== null,
    categoria: borrador.categoria,
    carta: borrador.carta,
    videojuego: borrador.videojuego,
    errores: erroresVisibles,
    esValido,
    seleccionarCategoria,
    cambiarCarta,
    cambiarVideojuego,
    marcarTocado,
  };
}
