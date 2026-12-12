import { createStore } from "zustand/vanilla";
import { useStore } from "zustand";
import type { EstadoBorradorPublicacion } from "../../application/BorradorPublicacionStore";
import { crearBorradorInicial } from "../../domain/entities/BorradorPublicacion";

/**
 * Fábrica del store en memoria para el borrador de publicación (patrón Factory + Store).
 * Permite crear instancias aisladas en pruebas unitarias y compartir una instancia en la app.
 */
export function crearBorradorPublicacionStore() {
  return createStore<EstadoBorradorPublicacion>((set) => ({
    borrador: crearBorradorInicial(),
    edicion: null,
    iniciarEdicion: (edicion, borrador) => set({ edicion, borrador }),
    cambiarCategoria: (categoria) =>
      set((estado) => ({
        borrador: { ...estado.borrador, categoria },
      })),
    actualizarCarta: (campo, valor) =>
      set((estado) => ({
        borrador: {
          ...estado.borrador,
          carta: { ...estado.borrador.carta, [campo]: valor },
        },
      })),
    actualizarVideojuego: (campo, valor) =>
      set((estado) => ({
        borrador: {
          ...estado.borrador,
          videojuego: { ...estado.borrador.videojuego, [campo]: valor },
        },
      })),
    actualizarPaso3: (campo, valor) =>
      set((estado) => ({
        borrador: {
          ...estado.borrador,
          paso3: { ...estado.borrador.paso3, [campo]: valor },
        },
      })),
    establecerFoto: (slot, foto) =>
      set((estado) => ({
        borrador: {
          ...estado.borrador,
          fotos: { ...estado.borrador.fotos, [slot]: foto },
        },
      })),
    reiniciar: () => set({ borrador: crearBorradorInicial(), edicion: null }),
  }));
}

export const borradorPublicacionStore = crearBorradorPublicacionStore();

export function useBorradorPublicacionStore(): EstadoBorradorPublicacion {
  return useStore(borradorPublicacionStore);
}
