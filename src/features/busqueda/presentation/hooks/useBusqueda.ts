import { useCallback, useEffect, useState } from "react";
import type { BuscarPublicaciones } from "../../application/BuscarPublicaciones";
import {
  crearFiltrosBusqueda,
  SIN_FILTROS,
  type OpcionesFiltro,
  type OrdenBusqueda,
} from "../../domain/entities/FiltrosBusqueda";
import type { ResultadoBusqueda } from "../../domain/entities/ResultadoBusqueda";
import {
  quitarFiltro,
  type ClaveFiltro,
} from "../../domain/services/describirFiltros";
import {
  claveDeEstado,
  type EstadoBusqueda,
} from "../../domain/services/parametrosUrl";
import { normalizarTexto } from "../../domain/validation/reglasBusqueda";
import { mensajeDeFallo } from "./mensajeDeFallo";

/** Espera sin escribir antes de pedir resultados al servidor. */
export const RETRASO_BUSQUEDA_MS = 300;

interface Carga {
  /** Consulta e intento a los que pertenece este resultado; sirve para descartar respuestas viejas. */
  clave: string;
  items: ResultadoBusqueda[];
  pagina: number;
  total: number;
  error?: string;
}

const ESTADO_INICIAL: EstadoBusqueda = { texto: "", filtros: SIN_FILTROS };

/**
 * ViewModel de la búsqueda: espera `retrasoMs` sin escribir antes de consultar, aplica los
 * filtros al instante, descarta las respuestas de consultas anteriores y pagina con scroll infinito.
 * Un texto vacío lista las publicaciones más recientes.
 */
export function useBusqueda(
  buscarPublicaciones: BuscarPublicaciones,
  inicial: EstadoBusqueda = ESTADO_INICIAL,
  retrasoMs = RETRASO_BUSQUEDA_MS,
) {
  const [texto, setTexto] = useState(inicial.texto);
  const [consulta, setConsulta] = useState(normalizarTexto(inicial.texto));
  const [filtros, setFiltros] = useState<OpcionesFiltro>(inicial.filtros);
  const [intento, setIntento] = useState(0);
  const [carga, setCarga] = useState<Carga | null>(null);
  const [cargandoMas, setCargandoMas] = useState(false);
  /** Sube cuando el estado se reemplaza desde fuera; sirve para refrescar la barra de búsqueda. */
  const [versionExterna, setVersionExterna] = useState(0);

  useEffect(() => {
    const espera = setTimeout(
      () => setConsulta(normalizarTexto(texto)),
      retrasoMs,
    );
    return () => clearTimeout(espera);
  }, [texto, retrasoMs]);

  const estado: EstadoBusqueda = { texto: consulta, filtros };
  const clave = `${intento}|${claveDeEstado(estado)}`;

  useEffect(() => {
    let vigente = true;
    void buscarPublicaciones
      .ejecutar(crearFiltrosBusqueda(consulta, 1, filtros))
      .then((resultado) => {
        if (!vigente) return;
        setCarga(
          resultado.ok
            ? {
                clave,
                items: resultado.value.items,
                pagina: resultado.value.pagina,
                total: resultado.value.total,
              }
            : {
                clave,
                items: [],
                pagina: 1,
                total: 0,
                error: mensajeDeFallo(resultado.error),
              },
        );
      });
    return () => {
      vigente = false;
    };
  }, [buscarPublicaciones, consulta, filtros, clave]);

  /** Busca de inmediato, sin esperar el retraso (Enter o lupa). */
  const buscarAhora = useCallback((nuevoTexto: string) => {
    setTexto(nuevoTexto);
    setConsulta(normalizarTexto(nuevoTexto));
  }, []);

  /** Reemplaza texto y filtros a la vez (cambio externo de la URL). */
  const reiniciar = useCallback((nuevo: EstadoBusqueda) => {
    setTexto(nuevo.texto);
    setConsulta(normalizarTexto(nuevo.texto));
    setFiltros(nuevo.filtros);
    setVersionExterna((n) => n + 1);
  }, []);

  const aplicarFiltros = useCallback(
    (nuevos: OpcionesFiltro) => setFiltros(nuevos),
    [],
  );
  const quitar = useCallback(
    (quitada: ClaveFiltro) =>
      setFiltros((actuales) => quitarFiltro(actuales, quitada)),
    [],
  );
  const limpiarFiltros = useCallback(
    () => setFiltros((actuales) => ({ ...SIN_FILTROS, orden: actuales.orden })),
    [],
  );
  const cambiarOrden = useCallback(
    (orden: OrdenBusqueda) =>
      setFiltros((actuales) => ({ ...actuales, orden })),
    [],
  );
  const cambiarCategoria = useCallback(
    (categoria: number | null) =>
      setFiltros((actuales) => ({
        ...actuales,
        categoria,
        // Juego, consola y condición dependen del tipo de categoría: se reinician al cambiarla.
        juego: null,
        plataforma: null,
        condicion: null,
      })),
    [],
  );

  const reintentar = useCallback(() => setIntento((n) => n + 1), []);

  const actual = carga?.clave === clave ? carga : null;

  const cargarMas = useCallback(async () => {
    if (!actual || actual.error || cargandoMas) return;
    if (actual.items.length >= actual.total) return;
    setCargandoMas(true);
    const resultado = await buscarPublicaciones.ejecutar(
      crearFiltrosBusqueda(consulta, actual.pagina + 1, filtros),
    );
    setCargandoMas(false);
    if (!resultado.ok) {
      setCarga({ ...actual, error: mensajeDeFallo(resultado.error) });
      return;
    }
    setCarga({
      clave: actual.clave,
      items: [...actual.items, ...resultado.value.items],
      pagina: resultado.value.pagina,
      total: resultado.value.total,
    });
  }, [actual, buscarPublicaciones, cargandoMas, consulta, filtros]);

  return {
    texto,
    consulta,
    filtros,
    estado,
    versionExterna,
    cambiarTexto: setTexto,
    buscarAhora,
    reiniciar,
    aplicarFiltros,
    quitar,
    limpiarFiltros,
    cambiarOrden,
    cambiarCategoria,
    reintentar,
    cargarMas,
    cargando: actual === null,
    cargandoMas,
    items: actual?.items ?? [],
    total: actual?.total ?? 0,
    error: actual?.error,
    hayMas:
      actual !== null && !actual.error && actual.items.length < actual.total,
  };
}
