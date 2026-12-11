import { useCallback, useEffect, useState } from "react";
import type { BuscarPublicaciones } from "../../application/BuscarPublicaciones";
import { crearFiltrosBusqueda } from "../../domain/entities/FiltrosBusqueda";
import type { ResultadoBusqueda } from "../../domain/entities/ResultadoBusqueda";
import type { BusquedaFallo } from "../../domain/errors/BusquedaFallo";
import { normalizarTexto } from "../../domain/validation/reglasBusqueda";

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

const mensajeDeFallo = (fallo: BusquedaFallo): string => {
  switch (fallo.tipo) {
    case "validacion":
      return fallo.mensaje;
    case "red":
      return "Sin conexión con el servidor. Revise su internet e intente de nuevo.";
    case "servidor":
      return "No se pudo realizar la búsqueda. Intente de nuevo.";
  }
};

/**
 * ViewModel de la búsqueda: espera `retrasoMs` sin escribir antes de consultar,
 * descarta las respuestas de textos anteriores y pagina con «Cargar más».
 * Un texto vacío lista las publicaciones más recientes.
 */
export function useBusqueda(
  buscarPublicaciones: BuscarPublicaciones,
  textoInicial = "",
  retrasoMs = RETRASO_BUSQUEDA_MS,
) {
  const [texto, setTexto] = useState(textoInicial);
  const [consulta, setConsulta] = useState(normalizarTexto(textoInicial));
  const [intento, setIntento] = useState(0);
  const [carga, setCarga] = useState<Carga | null>(null);
  const [cargandoMas, setCargandoMas] = useState(false);

  useEffect(() => {
    const espera = setTimeout(
      () => setConsulta(normalizarTexto(texto)),
      retrasoMs,
    );
    return () => clearTimeout(espera);
  }, [texto, retrasoMs]);

  const clave = `${intento}|${consulta}`;

  useEffect(() => {
    let vigente = true;
    void buscarPublicaciones
      .ejecutar(crearFiltrosBusqueda(consulta))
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
  }, [buscarPublicaciones, consulta, clave]);

  /** Busca de inmediato, sin esperar el retraso (Enter o lupa). */
  const buscarAhora = useCallback((nuevoTexto: string) => {
    setTexto(nuevoTexto);
    setConsulta(normalizarTexto(nuevoTexto));
  }, []);

  const reintentar = useCallback(() => setIntento((n) => n + 1), []);

  const actual = carga?.clave === clave ? carga : null;

  const cargarMas = useCallback(async () => {
    if (!actual || actual.error || cargandoMas) return;
    if (actual.items.length >= actual.total) return;
    setCargandoMas(true);
    const resultado = await buscarPublicaciones.ejecutar(
      crearFiltrosBusqueda(consulta, actual.pagina + 1),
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
  }, [actual, buscarPublicaciones, cargandoMas, consulta]);

  return {
    texto,
    consulta,
    cambiarTexto: setTexto,
    buscarAhora,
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
