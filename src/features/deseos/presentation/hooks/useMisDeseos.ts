import { useCallback, useEffect, useRef, useState } from "react";
import type { Deseo } from "../../domain/entities/Deseo";
import {
  mensajeDeFallo,
  type DeseosFallo,
} from "../../domain/errors/DeseosFallo";
import type { DependenciasDeseos } from "../DependenciasDeseos";

/** ViewModel de «Mis deseos»: lista paginada y quitar un anuncio. */
export function useMisDeseos(
  casos: Pick<DependenciasDeseos, "listar" | "quitar">,
) {
  const [items, setItems] = useState<Deseo[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [error, setError] = useState<DeseosFallo | null>(null);
  const [errorMas, setErrorMas] = useState(false);
  const [quitando, setQuitando] = useState<Record<string, true>>({});
  const [errores, setErrores] = useState<Record<string, string>>({});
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
          const conocidos = new Set(previos.map((d) => d.publicacionId));
          return [
            ...previos,
            ...res.value.items.filter((d) => !conocidos.has(d.publicacionId)),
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

  const quitar = useCallback(
    async (deseo: Deseo) => {
      const { publicacionId: id } = deseo;
      if (quitando[id]) return;
      setQuitando((previo) => ({ ...previo, [id]: true }));
      setErrores((previo) => {
        const copia = { ...previo };
        delete copia[id];
        return copia;
      });
      const res = await casos.quitar.ejecutar(id);
      setQuitando((previo) => {
        const copia = { ...previo };
        delete copia[id];
        return copia;
      });
      if (res.ok) {
        setItems((previos) => previos.filter((d) => d.publicacionId !== id));
        setTotal((t) => Math.max(0, t - 1));
        return;
      }
      if (res.error.tipo === "sesion") setSesionExpirada(true);
      setErrores((previo) => ({ ...previo, [id]: mensajeDeFallo(res.error) }));
    },
    [casos.quitar, quitando],
  );

  return {
    items,
    cargando,
    cargandoMas,
    hayMas: items.length < total,
    error,
    errorMas,
    quitando,
    errores,
    sesionExpirada,
    recargar,
    cargarMas,
    quitar,
  };
}
