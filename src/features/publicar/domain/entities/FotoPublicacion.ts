/** Posición de la foto en la publicación (el backend la recibe como `Orden`). */
export type SlotFoto = 1 | 2 | 3 | 4;

export const SLOTS_FOTO: readonly SlotFoto[] = [1, 2, 3, 4];

/** Slots obligatorios: 1 = Frente, 2 = Reverso. */
export const SLOT_FRENTE: SlotFoto = 1;
export const SLOT_REVERSO: SlotFoto = 2;
export const SLOTS_OBLIGATORIOS: readonly SlotFoto[] = [
  SLOT_FRENTE,
  SLOT_REVERSO,
];

/**
 * Imagen elegida por el vendedor, antes de subirla.
 * - `uri`: sirve para la vista previa (file:// en móvil, blob: en web).
 * - `archivoWeb`: el File/Blob del navegador, necesario para el FormData en web.
 */
export interface ArchivoFoto {
  uri: string;
  nombre: string;
  mimeType: string;
  tamanoBytes: number | null;
  archivoWeb?: Blob;
}

export type EstadoFoto =
  | { estado: "vacia" }
  | { estado: "subiendo"; archivo: ArchivoFoto }
  | { estado: "subida"; archivo: ArchivoFoto; url: string }
  | { estado: "error"; archivo: ArchivoFoto | null; mensaje: string };

export type FotosPublicacion = Record<SlotFoto, EstadoFoto>;

export const FOTO_VACIA: EstadoFoto = { estado: "vacia" };

export const crearFotosIniciales = (): FotosPublicacion => ({
  1: FOTO_VACIA,
  2: FOTO_VACIA,
  3: FOTO_VACIA,
  4: FOTO_VACIA,
});

export function etiquetaSlot(slot: SlotFoto): string {
  if (slot === SLOT_FRENTE) return "Frente";
  if (slot === SLOT_REVERSO) return "Reverso";
  return `Foto ${slot}`;
}

export function esSlotObligatorio(slot: SlotFoto): boolean {
  return SLOTS_OBLIGATORIOS.includes(slot);
}
