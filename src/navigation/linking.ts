import type { LinkingOptions } from "@react-navigation/native";
import { Platform } from "react-native";
import type { AuthStackParamList } from "./types";

/**
 * Direcciones de la app en web. Solo Explorar tiene URL propia
 * (`/explorar?q=charizard&juego=3&orden=precio_asc`), para poder compartir una búsqueda con sus filtros.
 * En Android no hay URL, así que no se configura.
 *
 * Sin sesión, la app siempre abre en Login: se ignora la URL con la que se cargó la página
 * (si no, una pestaña que quedó en `/explorar` se saltaría el inicio de sesión).
 */
export function crearLinking(
  estaAutenticado: boolean,
): LinkingOptions<AuthStackParamList> | undefined {
  if (Platform.OS !== "web") return undefined;
  return {
    prefixes: [],
    config: { screens: { Explorar: "explorar" } },
    ...(estaAutenticado ? {} : { getInitialURL: () => null }),
  };
}
