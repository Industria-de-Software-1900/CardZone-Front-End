import { useCallback, useEffect, useRef, useState } from "react";
import type {
  EstadoPublicacion,
  FiltroEstado,
  MiPublicacion,
} from "../../domain/entities/MiPublicacion";
import {
  mensajeDeFallo,
  type MisPublicacionesFallo,
} from "../../domain/errors/MisPublicacionesFallo";
import type { DependenciasMisPublicaciones } from "../DependenciasMisPublicaciones";

export type AccionPublicacion = "pausar" | "reactivar" | "eliminar";

const ESTADO_TRAS_ACCION: Record<
  Exclude<AccionPublicacion, "eliminar">,
  EstadoPublicacion
> = { pausar: "Pausada", reactivar: "Activa" };

const sinClave = <T>(
  registro: Record<string, T>,
  clave: string,
): Record<string, T> => {
  const copia = { ...registro };
  delete copia[clave];
  return copia;
};

/**
 * ViewModel de «Mis publicaciones»: lista paginada con filtro por estado y las
 * acciones Pausar, Reactivar y Eliminar (esta última con confirmación previa).
 */
export function useMisPublicaciones(casos: DependenciasMisPublicaciones) {
  const [filtro, setFiltro] = useState<FiltroEstado>("Todas");
  const [items, setItems] = useState<MiPublicacion[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [error, setError] = useState<MisPublicacionesFallo | null>(null);
  const [errorMas, setErrorMas] = useState(false);
  const [enCurso, setEnCurso] = useState<Record<string, AccionPublicacion>>({});
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [porEliminar, setPorEliminar] = useState<MiPublicacion | null>(null);
  const [sesionExpirada, setSesionExpirada] = useState(false);

  /** Identifica la última petición de lista para descartar respuestas obsoletas. */
  const solicitud = useRef(0);

  const pedir = useCallback(
    (filtroPedido: FiltroEstado, paginaPedida: number): Promise<void> => {
      const id = ++solicitud.current;
      return casos.listar.ejecutar(filtroPedido, paginaPedida).then((res) => {
        if (id !== solicitud.current) return;
        setCargando(false);
        setCargandoMas(false);
        if (!res.ok) {
          if (res.error.tipo === "sesion") setSesionExpirada(true);
          if (paginaPedida === 1) setError(res.error);
          else setErrorMas(true);
          return;
        }
        const { items: nuevos, total: totalServidor } = res.value;
        setError(null);
        setErrorMas(false);
        setTotal(totalServidor);
        setPagina(paginaPedida);
        setItems((previos) => {
          if (paginaPedida === 1) return nuevos;
          const conocidos = new Set(previos.map((p) => p.id));
          return [...previos, ...nuevos.filter((p) => !conocidos.has(p.id))];
        });
      });
    },
    [casos.listar],
  );

  useEffect(() => {
    void pedir("Todas", 1);
  }, [pedir]);

  const cambiarFiltro = useCallback(
    (nuevo: FiltroEstado) => {
      if (nuevo === filtro) return;
      setFiltro(nuevo);
      setItems([]);
      setTotal(0);
      setError(null);
      setErrores({});
      setCargando(true);
      void pedir(nuevo, 1);
    },
    [filtro, pedir],
  );

  const recargar = useCallback(() => {
    setError(null);
    setCargando(true);
    void pedir(filtro, 1);
  }, [filtro, pedir]);

  const cargarMas = useCallback(() => {
    if (cargando || cargandoMas || items.length >= total) return;
    setErrorMas(false);
    setCargandoMas(true);
    void pedir(filtro, pagina + 1);
  }, [cargando, cargandoMas, filtro, items.length, pagina, pedir, total]);

  const quitar = useCallback((id: string) => {
    setItems((previos) => previos.filter((p) => p.id !== id));
    setTotal((t) => Math.max(0, t - 1));
  }, []);

  const ejecutar = useCallback(
    async (publicacion: MiPublicacion, accion: AccionPublicacion) => {
      const { id } = publicacion;
      if (enCurso[id]) return;
      setEnCurso((previo) => ({ ...previo, [id]: accion }));
      setErrores((previo) => sinClave(previo, id));

      const resultado = await casos[accion].ejecutar(id);

      setEnCurso((previo) => sinClave(previo, id));
      if (!resultado.ok) {
        if (resultado.error.tipo === "sesion") setSesionExpirada(true);
        if (resultado.error.tipo === "noEncontrada") quitar(id);
        else {
          setErrores((previo) => ({
            ...previo,
            [id]: mensajeDeFallo(resultado.error),
          }));
        }
        return;
      }

      if (accion === "eliminar") {
        quitar(id);
        return;
      }
      const nuevoEstado = ESTADO_TRAS_ACCION[accion];
      // Con un filtro activo, la publicación deja de pertenecer a la lista.
      if (filtro !== "Todas" && filtro !== nuevoEstado) quitar(id);
      else {
        setItems((previos) =>
          previos.map((p) => (p.id === id ? { ...p, estado: nuevoEstado } : p)),
        );
      }
    },
    [casos, enCurso, filtro, quitar],
  );

  const pausar = useCallback(
    (p: MiPublicacion) => ejecutar(p, "pausar"),
    [ejecutar],
  );
  const reactivar = useCallback(
    (p: MiPublicacion) => ejecutar(p, "reactivar"),
    [ejecutar],
  );

  const pedirEliminar = useCallback(
    (p: MiPublicacion) => setPorEliminar(p),
    [],
  );
  const cancelarEliminar = useCallback(() => setPorEliminar(null), []);
  const confirmarEliminar = useCallback(async () => {
    if (!porEliminar) return;
    const objetivo = porEliminar;
    setPorEliminar(null);
    await ejecutar(objetivo, "eliminar");
  }, [ejecutar, porEliminar]);

  return {
    filtro,
    items,
    total,
    cargando,
    cargandoMas,
    hayMas: items.length < total,
    error,
    errorMas,
    enCurso,
    errores,
    porEliminar,
    sesionExpirada,
    cambiarFiltro,
    recargar,
    cargarMas,
    pausar,
    reactivar,
    pedirEliminar,
    cancelarEliminar,
    confirmarEliminar,
  };
}
