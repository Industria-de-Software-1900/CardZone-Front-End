import { useCallback, useMemo, useState } from "react";
import { useStore } from "zustand";
import type { StoreApi } from "zustand/vanilla";
import type { EditarPublicacion } from "../../application/EditarPublicacion";
import { ok, type Result } from "../../../../core/result/Result";
import type { PublicarArticulo } from "../../application/PublicarArticulo";
import type { EstadoBorradorPublicacion } from "../../application/BorradorPublicacionStore";
import {
  MAX_DESCRIPCION,
  modalidadLlevaPrecio,
  type DatosPaso3,
  type MetodoPago,
  type TipoEntrega,
} from "../../domain/entities/DatosPaso3";
import type {
  PasoPublicacion,
  PublicarFallo,
} from "../../domain/errors/PublicarFallo";
import {
  esPaso3Completo,
  validarPaso3,
  type CampoPaso3,
  type ErroresPaso3,
} from "../../domain/validation/reglasPaso3";
import { borradorPublicacionStore } from "../../infrastructure/store/useBorradorPublicacionStore";

const CAMPO_POR_NOMBRE: Record<string, CampoPaso3> = {
  modalidad: "modalidad",
  precio: "precio",
  metodospago: "metodosPago",
  tipoentrega: "tipoEntrega",
  costoenvio: "costoEnvio",
  ciudad: "ciudad",
  descripcion: "descripcion",
};

export interface AvisoOtroPaso {
  paso: Exclude<PasoPublicacion, 3>;
  mensajes: string[];
}

interface ErroresServidor {
  campos: ErroresPaso3;
  otrosPasos: AvisoOtroPaso[];
  general?: string;
  /** El servidor rechazó la publicación por el límite del plan (422). */
  limite?: boolean;
}

const SIN_ERRORES_SERVIDOR: ErroresServidor = { campos: {}, otrosPasos: [] };

function mensajeGeneral(fallo: PublicarFallo): string | undefined {
  switch (fallo.tipo) {
    case "red":
      return "Sin conexión con el servidor. Revise su internet e intente de nuevo.";
    case "sesion":
      return "Su sesión expiró. Inicie sesión de nuevo para publicar.";
    case "noEncontrada":
      return "Este anuncio ya no existe.";
    case "catalogo":
    case "sinPermiso":
    case "limite":
    case "conflicto":
    case "servidor":
      return fallo.mensaje;
    case "validacion":
      return undefined;
  }
}

/** Reparte los errores del servidor: campos de este paso, avisos de otros pasos y mensaje general. */
function repartirErrores(fallo: PublicarFallo): ErroresServidor {
  if (fallo.tipo === "limite") {
    return { campos: {}, otrosPasos: [], limite: true };
  }
  if (fallo.tipo !== "validacion") {
    return { campos: {}, otrosPasos: [], general: mensajeGeneral(fallo) };
  }
  const campos: ErroresPaso3 = {};
  const porPaso = new Map<1 | 2, string[]>();
  const generales: string[] = [];
  for (const error of fallo.errores) {
    if (error.paso === 3) {
      const campo = CAMPO_POR_NOMBRE[error.campo.toLowerCase()];
      if (campo) campos[campo] ??= error.mensaje;
      else generales.push(error.mensaje);
    } else {
      porPaso.set(error.paso, [
        ...(porPaso.get(error.paso) ?? []),
        error.mensaje,
      ]);
    }
  }
  const otrosPasos = [...porPaso.entries()].map(([paso, mensajes]) => ({
    paso,
    mensajes,
  }));
  return {
    campos,
    otrosPasos,
    general: generales.length > 0 ? generales.join(" ") : undefined,
  };
}

const alternar = <T extends string>(lista: readonly T[], valor: T): T[] =>
  lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];

/**
 * ViewModel del Paso 3 (precio y entrega) y del botón «Publicar».
 * Valida con las reglas de `domain/` y reparte los errores del servidor por paso.
 */
export function usePublicarPaso3(
  publicarArticulo: PublicarArticulo,
  store: StoreApi<EstadoBorradorPublicacion> = borradorPublicacionStore,
  editarPublicacion?: EditarPublicacion,
) {
  const { borrador, edicion, actualizarPaso3, reiniciar } = useStore(store);
  const datos = borrador.paso3;

  const [tocados, setTocados] = useState<Partial<Record<CampoPaso3, boolean>>>(
    {},
  );
  const [intentoEnvio, setIntentoEnvio] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [servidor, setServidor] =
    useState<ErroresServidor>(SIN_ERRORES_SERVIDOR);

  const erroresCompletos = useMemo(() => validarPaso3(datos), [datos]);
  const esValido = useMemo(() => esPaso3Completo(datos), [datos]);

  const errores = useMemo<ErroresPaso3>(() => {
    const visibles: ErroresPaso3 = { ...servidor.campos };
    for (const [campo, mensaje] of Object.entries(erroresCompletos)) {
      const clave = campo as CampoPaso3;
      if ((intentoEnvio || tocados[clave]) && mensaje) {
        visibles[clave] = mensaje;
      }
    }
    return visibles;
  }, [erroresCompletos, servidor.campos, tocados, intentoEnvio]);

  const marcarTocado = useCallback((campo: CampoPaso3) => {
    setTocados((prev) => (prev[campo] ? prev : { ...prev, [campo]: true }));
  }, []);

  const cambiar = useCallback(
    <K extends keyof DatosPaso3>(campo: K, valor: DatosPaso3[K]) => {
      actualizarPaso3(campo, valor);
      setServidor((prev) =>
        prev.campos[campo]
          ? { ...prev, campos: { ...prev.campos, [campo]: undefined } }
          : prev,
      );
    },
    [actualizarPaso3],
  );

  const alternarMetodoPago = useCallback(
    (metodo: MetodoPago) => {
      cambiar("metodosPago", alternar(datos.metodosPago, metodo));
      marcarTocado("metodosPago");
    },
    [cambiar, datos.metodosPago, marcarTocado],
  );

  const alternarTipoEntrega = useCallback(
    (tipo: TipoEntrega) => {
      cambiar("tipoEntrega", alternar(datos.tipoEntrega, tipo));
      marcarTocado("tipoEntrega");
    },
    [cambiar, datos.tipoEntrega, marcarTocado],
  );

  /**
   * Publica el anuncio, o guarda los cambios si se está editando. Devuelve el id del
   * anuncio, o `null` si hubo errores (quedan en el estado).
   */
  const publicar = useCallback(async (): Promise<string | null> => {
    setIntentoEnvio(true);
    if (!esValido || enviando) return null;

    setEnviando(true);
    setServidor(SIN_ERRORES_SERVIDOR);
    let resultado: Result<string, PublicarFallo>;
    if (edicion && editarPublicacion) {
      const guardado = await editarPublicacion.ejecutar(edicion, borrador);
      resultado = guardado.ok ? ok(edicion.id) : guardado;
    } else {
      const publicado = await publicarArticulo.ejecutar(borrador);
      resultado = publicado.ok ? ok(publicado.value.id) : publicado;
    }
    setEnviando(false);

    if (resultado.ok) {
      reiniciar();
      return resultado.value;
    }
    setServidor(repartirErrores(resultado.error));
    return null;
  }, [
    borrador,
    edicion,
    editarPublicacion,
    enviando,
    esValido,
    publicarArticulo,
    reiniciar,
  ]);

  return {
    datos,
    editando: edicion !== null,
    errores,
    esValido,
    enviando,
    mostrarPrecio: modalidadLlevaPrecio(datos.modalidad),
    mostrarPagos: modalidadLlevaPrecio(datos.modalidad),
    mostrarCostoEnvio: datos.tipoEntrega.includes("Encomienda"),
    caracteresDescripcion: datos.descripcion.length,
    maxDescripcion: MAX_DESCRIPCION,
    avisosOtrosPasos: servidor.otrosPasos,
    errorGeneral: servidor.general,
    limitePlan: servidor.limite === true,
    cambiar,
    marcarTocado,
    alternarMetodoPago,
    alternarTipoEntrega,
    publicar,
  };
}
