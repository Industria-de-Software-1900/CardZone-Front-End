import { RefObject, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";

/** En react-native-web la ref de un View es el elemento del DOM. */
function comoElementoDom(nodo: unknown): HTMLElement | null {
  return nodo && typeof (nodo as HTMLElement).addEventListener === "function"
    ? (nodo as HTMLElement)
    : null;
}

function primeraImagen(evento: DragEvent): File | undefined {
  const archivos = Array.from(evento.dataTransfer?.files ?? []);
  return archivos.find((f) => f.type.startsWith("image/")) ?? archivos[0];
}

/**
 * Solo web: convierte la vista referenciada en una zona para soltar archivos.
 * Devuelve true mientras el usuario arrastra un archivo encima (para resaltarla).
 * En móvil no hace nada.
 */
export function useSoltarArchivoWeb(
  ref: RefObject<unknown>,
  onArchivo: (archivo: File) => void,
  habilitado = true,
): boolean {
  const [arrastrando, setArrastrando] = useState(false);
  const onArchivoRef = useRef(onArchivo);

  useEffect(() => {
    onArchivoRef.current = onArchivo;
  }, [onArchivo]);

  useEffect(() => {
    if (Platform.OS !== "web" || !habilitado) return;
    const nodo = comoElementoDom(ref.current);
    if (!nodo) return;

    const alPasar = (evento: DragEvent) => {
      evento.preventDefault();
      if (evento.dataTransfer) evento.dataTransfer.dropEffect = "copy";
      setArrastrando(true);
    };
    const alSalir = (evento: DragEvent) => {
      // dragleave también se dispara al pasar sobre un hijo: solo cuenta si sale del nodo.
      if (!nodo.contains(evento.relatedTarget as Node | null)) {
        setArrastrando(false);
      }
    };
    const alSoltar = (evento: DragEvent) => {
      evento.preventDefault();
      evento.stopPropagation();
      setArrastrando(false);
      const archivo = primeraImagen(evento);
      if (archivo) onArchivoRef.current(archivo);
    };

    nodo.addEventListener("dragenter", alPasar);
    nodo.addEventListener("dragover", alPasar);
    nodo.addEventListener("dragleave", alSalir);
    nodo.addEventListener("drop", alSoltar);
    return () => {
      nodo.removeEventListener("dragenter", alPasar);
      nodo.removeEventListener("dragover", alPasar);
      nodo.removeEventListener("dragleave", alSalir);
      nodo.removeEventListener("drop", alSoltar);
      setArrastrando(false);
    };
  }, [ref, habilitado]);

  return arrastrando;
}

/**
 * Solo web: evita que el navegador abra la imagen (y se pierda el borrador)
 * si el usuario la suelta fuera de un slot.
 */
export function usePrevenirSoltarFueraWeb(): void {
  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return;
    const prevenir = (evento: DragEvent) => evento.preventDefault();
    window.addEventListener("dragover", prevenir);
    window.addEventListener("drop", prevenir);
    return () => {
      window.removeEventListener("dragover", prevenir);
      window.removeEventListener("drop", prevenir);
    };
  }, []);
}
