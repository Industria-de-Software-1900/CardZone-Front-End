import { useCallback, useEffect, useRef, useState } from "react";
import {
  contarActivas,
  type AlertaBusqueda,
} from "../../domain/entities/Alerta";
import {
  mensajeDeFallo,
  type AlertasFallo,
} from "../../domain/errors/AlertasFallo";
import type { DependenciasAlertas } from "../DependenciasAlertas";

const sinClave = <T>(registro: Record<string, T>, clave: string) => {
  const copia = { ...registro };
  delete copia[clave];
  return copia;
};

/** ViewModel de «Mis alertas»: lista, activar o pausar, y eliminar con confirmación. */
export function useMisAlertas(
  casos: Pick<DependenciasAlertas, "listar" | "cambiarEstado" | "eliminar">,
) {
  const [alertas, setAlertas] = useState<AlertaBusqueda[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<AlertasFallo | null>(null);
  const [enCurso, setEnCurso] = useState<Record<string, true>>({});
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [porEliminar, setPorEliminar] = useState<AlertaBusqueda | null>(null);
  const [sesionExpirada, setSesionExpirada] = useState(false);
  const solicitud = useRef(0);

  const pedir = useCallback((): Promise<void> => {
    const id = ++solicitud.current;
    return casos.listar.ejecutar().then((res) => {
      if (id !== solicitud.current) return;
      setCargando(false);
      if (res.ok) {
        setError(null);
        setAlertas(res.value);
        return;
      }
      if (res.error.tipo === "sesion") setSesionExpirada(true);
      setError(res.error);
    });
  }, [casos.listar]);

  useEffect(() => {
    void pedir();
  }, [pedir]);

  const recargar = useCallback(() => {
    setError(null);
    setCargando(true);
    void pedir();
  }, [pedir]);

  const terminar = useCallback((id: string, fallo: AlertasFallo | null) => {
    setEnCurso((previo) => sinClave(previo, id));
    if (!fallo) return;
    if (fallo.tipo === "sesion") setSesionExpirada(true);
    if (fallo.tipo === "noEncontrada") {
      setAlertas((previas) => previas.filter((a) => a.id !== id));
      return;
    }
    setErrores((previo) => ({ ...previo, [id]: mensajeDeFallo(fallo) }));
  }, []);

  const alternar = useCallback(
    async (alerta: AlertaBusqueda) => {
      if (enCurso[alerta.id]) return;
      setEnCurso((previo) => ({ ...previo, [alerta.id]: true }));
      setErrores((previo) => sinClave(previo, alerta.id));
      const res = await casos.cambiarEstado.ejecutar(alerta.id, !alerta.activa);
      if (res.ok) {
        const actualizada = res.value;
        setAlertas((previas) =>
          previas.map((a) => (a.id === actualizada.id ? actualizada : a)),
        );
        terminar(alerta.id, null);
      } else {
        terminar(alerta.id, res.error);
      }
    },
    [casos.cambiarEstado, enCurso, terminar],
  );

  const pedirEliminar = useCallback(
    (a: AlertaBusqueda) => setPorEliminar(a),
    [],
  );
  const cancelarEliminar = useCallback(() => setPorEliminar(null), []);
  const confirmarEliminar = useCallback(async () => {
    if (!porEliminar) return;
    const { id } = porEliminar;
    setPorEliminar(null);
    setEnCurso((previo) => ({ ...previo, [id]: true }));
    setErrores((previo) => sinClave(previo, id));
    const res = await casos.eliminar.ejecutar(id);
    if (res.ok) {
      setAlertas((previas) => previas.filter((a) => a.id !== id));
      terminar(id, null);
    } else {
      terminar(id, res.error);
    }
  }, [casos.eliminar, porEliminar, terminar]);

  return {
    alertas,
    activas: contarActivas(alertas),
    cargando,
    error,
    enCurso,
    errores,
    porEliminar,
    sesionExpirada,
    recargar,
    alternar,
    pedirEliminar,
    cancelarEliminar,
    confirmarEliminar,
  };
}
