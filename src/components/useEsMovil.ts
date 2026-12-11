import { useWindowDimensions } from "react-native";

/** Mismo punto de corte que usa `TopNavBar` para su versión móvil. */
export const ANCHO_MOVIL = 520;

export function useEsMovil(): boolean {
  return useWindowDimensions().width < ANCHO_MOVIL;
}
