import { useCallback, useMemo, useState } from "react";
import {
  SIN_FILTROS,
  type OpcionesFiltro,
} from "../../domain/entities/FiltrosBusqueda";
import { parsearMonto } from "../../../../core/format/moneda";
import { validarFiltros } from "../../domain/validation/reglasFiltros";

/**
 * Panel de filtros: trabaja sobre un borrador y solo lo entrega a la búsqueda con «Aplicar».
 * Los campos de precio se editan como texto para no perder lo que el usuario está escribiendo.
 */
export function usePanelFiltros(
  aplicados: OpcionesFiltro,
  alAplicar: (filtros: OpcionesFiltro) => void,
) {
  const [abierto, setAbierto] = useState(false);
  const [borrador, setBorrador] = useState<OpcionesFiltro>(aplicados);
  const [precioMin, setPrecioMin] = useState("");
  const [precioMax, setPrecioMax] = useState("");

  const cargar = useCallback((filtros: OpcionesFiltro) => {
    setBorrador(filtros);
    setPrecioMin(filtros.precioMin === null ? "" : String(filtros.precioMin));
    setPrecioMax(filtros.precioMax === null ? "" : String(filtros.precioMax));
  }, []);

  const abrir = useCallback(() => {
    cargar(aplicados);
    setAbierto(true);
  }, [aplicados, cargar]);
  const cerrar = useCallback(() => setAbierto(false), []);

  const conPrecios = useMemo<OpcionesFiltro>(
    () => ({
      ...borrador,
      precioMin: parsearMonto(precioMin),
      precioMax: parsearMonto(precioMax),
    }),
    [borrador, precioMin, precioMax],
  );
  const errores = validarFiltros(conPrecios);
  const hayErrores = Object.keys(errores).length > 0;

  const cambiar = useCallback(
    (cambios: Partial<OpcionesFiltro>) =>
      setBorrador((actual) => ({ ...actual, ...cambios })),
    [],
  );

  const aplicar = useCallback(() => {
    if (hayErrores) return;
    alAplicar(conPrecios);
    setAbierto(false);
  }, [alAplicar, conPrecios, hayErrores]);

  const limpiar = useCallback(() => {
    cargar({ ...SIN_FILTROS, orden: aplicados.orden });
  }, [aplicados.orden, cargar]);

  return {
    abierto,
    abrir,
    cerrar,
    borrador,
    precioMin,
    precioMax,
    cambiarPrecioMin: setPrecioMin,
    cambiarPrecioMax: setPrecioMax,
    cambiar,
    errores,
    puedeAplicar: !hayErrores,
    aplicar,
    limpiar,
  };
}
