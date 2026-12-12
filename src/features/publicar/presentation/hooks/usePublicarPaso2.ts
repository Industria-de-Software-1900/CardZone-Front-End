import { useCallback, useMemo, useRef, useState } from "react";
import { useStore } from "zustand";
import type { StoreApi } from "zustand/vanilla";
import type { EstadoBorradorPublicacion } from "../../application/BorradorPublicacionStore";
import type { Camara, CamaraFallo } from "../../application/Camara";
import type { SubirFotoPublicacion } from "../../application/SubirFotoPublicacion";
import {
  FOTO_VACIA,
  type ArchivoFoto,
  type SlotFoto,
} from "../../domain/entities/FotoPublicacion";
import type { SubidaFotoFallo } from "../../domain/repositories/FotoPublicacionRepository";
import { esPaso2Completo } from "../../domain/validation/reglasPaso2";
import { borradorPublicacionStore } from "../../infrastructure/store/useBorradorPublicacionStore";

export type OrigenFoto = "camara" | "galeria";

export function mensajeSubidaFallo(fallo: SubidaFotoFallo): string {
  switch (fallo.tipo) {
    case "red":
      return "Sin conexión. Revisa tu red y reintenta.";
    case "rechazada":
      return fallo.mensaje;
    default:
      return "No se pudo subir la foto. Reintenta.";
  }
}

export function mensajeCamaraFallo(fallo: CamaraFallo): string {
  return fallo === "sin-permiso"
    ? "Permite el acceso a la cámara en los ajustes del teléfono para tomar la foto."
    : "No se pudo abrir la cámara o la galería. Inténtalo de nuevo.";
}

/**
 * Hook de presentación del Paso 2 (fotos).
 * Cada slot sube su foto de forma independiente; si el vendedor quita o reemplaza
 * la foto mientras sube, el resultado anterior se descarta.
 */
export function usePublicarPaso2(
  subirFoto: SubirFotoPublicacion,
  camara: Camara,
  store: StoreApi<EstadoBorradorPublicacion> = borradorPublicacionStore,
) {
  const fotos = useStore(store, (estado) => estado.borrador.fotos);
  const establecerFoto = useStore(store, (estado) => estado.establecerFoto);
  const editando = useStore(store, (estado) => estado.edicion !== null);
  const [avisoCamara, setAvisoCamara] = useState<string | null>(null);

  // Contador por slot para ignorar respuestas de subidas ya obsoletas.
  const intentos = useRef<Record<SlotFoto, number>>({ 1: 0, 2: 0, 3: 0, 4: 0 });

  const subir = useCallback(
    async (slot: SlotFoto, archivo: ArchivoFoto) => {
      const intento = ++intentos.current[slot];
      setAvisoCamara(null);
      establecerFoto(slot, { estado: "subiendo", archivo });

      const resultado = await subirFoto.ejecutar(archivo);
      if (intentos.current[slot] !== intento) return;

      establecerFoto(
        slot,
        resultado.ok
          ? { estado: "subida", archivo, url: resultado.value }
          : {
              estado: "error",
              archivo,
              mensaje: mensajeSubidaFallo(resultado.error),
            },
      );
    },
    [establecerFoto, subirFoto],
  );

  const capturar = useCallback(
    async (slot: SlotFoto, origen: OrigenFoto) => {
      setAvisoCamara(null);
      const resultado =
        origen === "camara"
          ? await camara.tomarFoto()
          : await camara.elegirImagen();

      if (!resultado.ok) {
        setAvisoCamara(mensajeCamaraFallo(resultado.error));
        return;
      }
      // null = el usuario canceló: se conserva la foto que ya tenía el slot.
      if (resultado.value) {
        await subir(slot, resultado.value);
      }
    },
    [camara, subir],
  );

  const quitar = useCallback(
    (slot: SlotFoto) => {
      intentos.current[slot]++;
      establecerFoto(slot, FOTO_VACIA);
    },
    [establecerFoto],
  );

  const reintentar = useCallback(
    async (slot: SlotFoto) => {
      const foto = store.getState().borrador.fotos[slot];
      if (foto.estado === "error" && foto.archivo) {
        await subir(slot, foto.archivo);
      }
    },
    [store, subir],
  );

  const esValido = useMemo(() => esPaso2Completo(fotos), [fotos]);

  return {
    editando,
    fotos,
    esValido,
    puedeTomarFoto: camara.puedeTomarFoto,
    avisoCamara,
    capturar,
    subir,
    quitar,
    reintentar,
  };
}
