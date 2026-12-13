import { useCallback, useState } from "react";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import { ok } from "../../../../core/result/Result";
import {
  type CambioPrecio,
  type ErroresCambioPrecio,
  fechaISO,
  mensajePrecioFallo,
  type PrecioConfigurable,
  type PrecioFallo,
  validarCambioPrecio,
} from "../../domain/Precio";
import type { DependenciasAdmin } from "../DependenciasAdmin";

interface Datos {
  precios: PrecioConfigurable[];
  nombres: Record<string, string>;
}

interface Formulario {
  precio: PrecioConfigurable;
  monto: string;
  fecha: string;
}

/**
 * HU-15.5: tabla de precios, formulario de edición (monto y fecha, hoy por defecto),
 * confirmación con precio anterior y nuevo, e historial con quién lo cambió.
 */
export function usePreciosAdmin(
  deps: DependenciasAdmin,
  hoy: () => Date = () => new Date(),
) {
  const consulta = useConsulta<Datos, PrecioFallo>(
    useCallback(async () => {
      const [precios, nombres] = await Promise.all([
        deps.listarPrecios.ejecutar(),
        deps.nombresAdministradores.ejecutar(),
      ]);
      if (!precios.ok) return precios;
      return ok({
        precios: precios.value,
        nombres: nombres.ok ? nombres.value : {},
      });
    }, [deps]),
  );

  const [form, setForm] = useState<Formulario | null>(null);
  const [errores, setErrores] = useState<ErroresCambioPrecio>({});
  const [porConfirmar, setPorConfirmar] = useState<CambioPrecio | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [abiertos, setAbiertos] = useState<Record<string, boolean>>({});

  const nombres = consulta.datos?.nombres ?? {};

  const editar = (precio: PrecioConfigurable) => {
    setForm({
      precio,
      monto: precio.vigente ? precio.vigente.monto.toFixed(2) : "",
      fecha: fechaISO(hoy()),
    });
    setErrores({});
    setErrorGuardar(null);
    setAviso(null);
  };

  const cambiar = (campo: "monto" | "fecha", valor: string) => {
    setForm((f) => (f ? { ...f, [campo]: valor } : f));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  /** Valida y pasa a la confirmación. */
  const revisar = () => {
    if (!form) return;
    const { cambio, errores: e } = validarCambioPrecio(
      form.precio.clave,
      form.monto,
      form.fecha,
      hoy(),
    );
    setErrores(e);
    if (cambio) setPorConfirmar(cambio);
  };

  const confirmar = async () => {
    if (!porConfirmar || guardando) return;
    setGuardando(true);
    setErrorGuardar(null);
    const r = await deps.actualizarPrecio.ejecutar(porConfirmar);
    setGuardando(false);
    setPorConfirmar(null);
    if (!r.ok) return setErrorGuardar(mensajePrecioFallo(r.error));
    setForm(null);
    setAviso(
      r.value.programado
        ? "Precio programado. Aplicará desde la fecha indicada."
        : "Precio actualizado.",
    );
    consulta.recargar();
  };

  return {
    cargando: consulta.cargando,
    mensajeError: consulta.error ? mensajePrecioFallo(consulta.error) : null,
    sinPermiso: consulta.error?.tipo === "sin-permiso",
    recargar: consulta.recargar,
    precios: consulta.datos?.precios ?? [],
    /** "por ana_admin" o un genérico si no se conoce al administrador. */
    autor: (id: string | null) =>
      id
        ? `por ${nombres[id.toLowerCase()] ?? "un administrador"}`
        : "precio inicial",
    form,
    errores,
    porConfirmar,
    guardando,
    errorGuardar,
    aviso,
    editar,
    cerrar: () => setForm(null),
    cambiar,
    revisar,
    cancelarConfirmacion: () => setPorConfirmar(null),
    confirmar,
    historialAbierto: (clave: string) => abiertos[clave] === true,
    alternarHistorial: (clave: string) =>
      setAbiertos((a) => ({ ...a, [clave]: !a[clave] })),
  };
}
