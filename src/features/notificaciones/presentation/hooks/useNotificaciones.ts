import { useCallback, useEffect, useRef, useState } from "react";
import {
  estaLeida,
  type Notificacion,
} from "../../domain/entities/Notificacion";
import {
  mensajeDeFallo,
  type NotificacionesFallo,
} from "../../domain/errors/NotificacionesFallo";
import type { DependenciasNotificaciones } from "../DependenciasNotificaciones";

/** ViewModel de «Notificaciones»: lista paginada, marcar una o todas como leídas. */
export function useNotificaciones(
  casos: Pick<
    DependenciasNotificaciones,
    "listar" | "marcarLeida" | "leerTodas"
  >,
) {
  const [items, setItems] = useState<Notificacion[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [error, setError] = useState<NotificacionesFallo | null>(null);
  const [errorMas, setErrorMas] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | undefined>();
  const [leyendoTodas, setLeyendoTodas] = useState(false);
  const [sesionExpirada, setSesionExpirada] = useState(false);
  const solicitud = useRef(0);

  const pedir = useCallback(
    (paginaPedida: number): Promise<void> => {
      const id = ++solicitud.current;
      return casos.listar.ejecutar(paginaPedida).then((res) => {
        if (id !== solicitud.current) return;
        setCargando(false);
        setCargandoMas(false);
        if (!res.ok) {
          if (res.error.tipo === "sesion") setSesionExpirada(true);
          if (paginaPedida === 1) setError(res.error);
          else setErrorMas(true);
          return;
        }
        setError(null);
        setErrorMas(false);
        setTotal(res.value.total);
        setPagina(paginaPedida);
        setItems((previos) => {
          if (paginaPedida === 1) return res.value.items;
          const conocidos = new Set(previos.map((n) => n.id));
          return [
            ...previos,
            ...res.value.items.filter((n) => !conocidos.has(n.id)),
          ];
        });
      });
    },
    [casos.listar],
  );

  useEffect(() => {
    void pedir(1);
  }, [pedir]);

  const recargar = useCallback(() => {
    setError(null);
    setCargando(true);
    void pedir(1);
  }, [pedir]);

  const cargarMas = useCallback(() => {
    if (cargando || cargandoMas || items.length >= total) return;
    setErrorMas(false);
    setCargandoMas(true);
    void pedir(pagina + 1);
  }, [cargando, cargandoMas, items.length, pagina, pedir, total]);

  /** Marca como leída (sin esperar: si falla se vuelve a dejar sin leer). */
  const marcarLeida = useCallback(
    async (notificacion: Notificacion) => {
      if (estaLeida(notificacion)) return;
      const ahora = new Date().toISOString();
      const poner = (leidaEn: string | null) =>
        setItems((previos) =>
          previos.map((n) =>
            n.id === notificacion.id ? { ...n, leidaEn } : n,
          ),
        );
      poner(ahora);
      const res = await casos.marcarLeida.ejecutar(notificacion.id);
      if (!res.ok) {
        poner(null);
        if (res.error.tipo === "sesion") setSesionExpirada(true);
        setErrorAccion(mensajeDeFallo(res.error));
      }
    },
    [casos.marcarLeida],
  );

  const leerTodas = useCallback(async () => {
    if (leyendoTodas) return;
    setLeyendoTodas(true);
    setErrorAccion(undefined);
    const res = await casos.leerTodas.ejecutar();
    setLeyendoTodas(false);
    if (res.ok) {
      const ahora = new Date().toISOString();
      setItems((previos) =>
        previos.map((n) => ({ ...n, leidaEn: n.leidaEn ?? ahora })),
      );
      return;
    }
    if (res.error.tipo === "sesion") setSesionExpirada(true);
    setErrorAccion(mensajeDeFallo(res.error));
  }, [casos.leerTodas, leyendoTodas]);

  return {
    items,
    cargando,
    cargandoMas,
    hayMas: items.length < total,
    hayNoLeidas: items.some((n) => !estaLeida(n)),
    error,
    errorMas,
    errorAccion,
    leyendoTodas,
    sesionExpirada,
    recargar,
    cargarMas,
    marcarLeida,
    leerTodas,
  };
}
