import { useCallback, useEffect, useState } from "react";
import type {
  CanalNotificacion,
  PreferenciaNotificacion,
} from "../../domain/entities/Notificacion";
import {
  mensajeDeFallo,
  type NotificacionesFallo,
} from "../../domain/errors/NotificacionesFallo";
import type { DependenciasNotificaciones } from "../DependenciasNotificaciones";

/** ViewModel de «Preferencias de avisos»: un interruptor por tipo y canal; el servidor tiene la última palabra. */
export function usePreferenciasNotificacion(
  casos: Pick<
    DependenciasNotificaciones,
    "obtenerPreferencias" | "actualizarPreferencias"
  >,
) {
  const [preferencias, setPreferencias] = useState<PreferenciaNotificacion[]>(
    [],
  );
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<NotificacionesFallo | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState<string | undefined>();
  const [sesionExpirada, setSesionExpirada] = useState(false);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    void casos.obtenerPreferencias.ejecutar().then((res) => {
      if (!vigente) return;
      setCargando(false);
      if (res.ok) {
        setError(null);
        setPreferencias(res.value);
      } else {
        if (res.error.tipo === "sesion") setSesionExpirada(true);
        setError(res.error);
      }
    });
    return () => {
      vigente = false;
    };
  }, [casos.obtenerPreferencias, intento]);

  const recargar = useCallback(() => {
    setCargando(true);
    setError(null);
    setIntento((n) => n + 1);
  }, []);

  /** Cambia un canal y guarda al instante; si el servidor lo rechaza, vuelve al valor anterior. */
  const cambiar = useCallback(
    async (tipo: string, canal: CanalNotificacion, valor: boolean) => {
      const anterior = preferencias;
      const actual = anterior.find((p) => p.tipo === tipo);
      if (!actual || actual.obligatoria || guardando) return;
      const nuevas = anterior.map((p) =>
        p.tipo === tipo ? { ...p, [canal]: valor } : p,
      );
      setPreferencias(nuevas);
      setErrorGuardar(undefined);
      setGuardando(true);
      const res = await casos.actualizarPreferencias.ejecutar(
        nuevas.filter((p) => p.tipo === tipo),
      );
      setGuardando(false);
      if (res.ok) {
        setPreferencias(res.value.length > 0 ? res.value : nuevas);
        return;
      }
      setPreferencias(anterior);
      if (res.error.tipo === "sesion") setSesionExpirada(true);
      setErrorGuardar(mensajeDeFallo(res.error));
    },
    [casos.actualizarPreferencias, guardando, preferencias],
  );

  return {
    preferencias,
    cargando,
    error,
    guardando,
    errorGuardar,
    sesionExpirada,
    recargar,
    cambiar,
  };
}
