import { useCallback, useState } from "react";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import type { Result } from "../../../../core/result/Result";
import type {
  ArchivoComprobante,
  PagoPedido,
} from "../../domain/entities/PagoPedido";
import type { PagoFallo } from "../../domain/repositories/PagosRepository";
import { validarComprobante } from "../../domain/validation/reglasComprobante";
import type { DependenciasPagos } from "../DependenciasPagos";
import { mensajePagoFallo, mensajeSelectorFallo } from "../mensajesPago";

export type OrigenComprobante = "camara" | "galeria" | "pdf";
export type AccionPago = "enviar" | "confirmar" | "rechazar";

/**
 * Estado del pago de un pedido para comprador (subir comprobante) y
 * vendedor (confirmar o rechazar). Cada acción devuelve el pago actualizado.
 */
export function usePagoPedido(deps: DependenciasPagos, pedidoId: string) {
  const consultar = useCallback(
    () => deps.obtenerPago.ejecutar(pedidoId),
    [deps, pedidoId],
  );
  const consulta = useConsulta(consultar);
  const [actualizado, setActualizado] = useState<PagoPedido | null>(null);
  const [archivo, setArchivo] = useState<ArchivoComprobante | null>(null);
  const [errorArchivo, setErrorArchivo] = useState<string | null>(null);
  const [enCurso, setEnCurso] = useState<AccionPago | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [sesionPerdida, setSesionPerdida] = useState(false);

  const pago =
    actualizado?.pedidoId === pedidoId ? actualizado : consulta.datos;

  const elegir = useCallback(
    async (origen: OrigenComprobante) => {
      const { selector } = deps;
      const r =
        origen === "camara"
          ? await selector.tomarFoto()
          : origen === "galeria"
            ? await selector.elegirImagen()
            : await selector.elegirPdf();
      if (!r.ok) {
        setErrorArchivo(mensajeSelectorFallo(r.error));
        return;
      }
      if (!r.value) return; // canceló
      const motivo = validarComprobante(r.value);
      setErrorArchivo(motivo);
      setArchivo(motivo ? null : r.value);
    },
    [deps],
  );

  const quitarArchivo = useCallback(() => {
    setArchivo(null);
    setErrorArchivo(null);
  }, []);

  const ejecutar = useCallback(
    async (
      accion: AccionPago,
      operacion: () => Promise<Result<PagoPedido, PagoFallo>>,
    ) => {
      if (enCurso) return false;
      setEnCurso(accion);
      setErrorAccion(null);
      const r = await operacion();
      setEnCurso(null);
      if (r.ok) {
        setActualizado(r.value);
        return true;
      }
      if (r.error.tipo === "sesion") setSesionPerdida(true);
      setErrorAccion(mensajePagoFallo(r.error));
      return false;
    },
    [enCurso],
  );

  const enviar = useCallback(async () => {
    if (!archivo) return;
    const listo = await ejecutar("enviar", () =>
      deps.subirComprobante.ejecutar(pedidoId, archivo),
    );
    if (listo) setArchivo(null);
  }, [archivo, deps, ejecutar, pedidoId]);

  const confirmar = useCallback(
    () =>
      ejecutar("confirmar", () => deps.confirmarComprobante.ejecutar(pedidoId)),
    [deps, ejecutar, pedidoId],
  );

  const rechazar = useCallback(
    (motivo: string) =>
      ejecutar("rechazar", () =>
        deps.rechazarComprobante.ejecutar(pedidoId, motivo),
      ),
    [deps, ejecutar, pedidoId],
  );

  const recargar = useCallback(() => {
    setActualizado(null);
    setErrorAccion(null);
    consulta.recargar();
  }, [consulta]);

  return {
    pago,
    puedeTomarFoto: deps.selector.puedeTomarFoto,
    cargando: consulta.cargando && !pago,
    errorCarga:
      !pago && consulta.error ? mensajePagoFallo(consulta.error) : null,
    sesionExpirada: sesionPerdida || consulta.error?.tipo === "sesion",
    archivo,
    errorArchivo,
    enCurso,
    errorAccion,
    elegir,
    quitarArchivo,
    enviar,
    confirmar,
    rechazar,
    recargar,
  };
}
