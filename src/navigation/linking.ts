import type { LinkingOptions } from "@react-navigation/native";
import { Platform } from "react-native";
import type { AuthStackParamList } from "./types";

/**
 * Direcciones de la app en web. Solo Explorar tiene URL propia
 * (`/explorar?q=charizard&juego=3&orden=precio_asc`), para poder compartir una búsqueda con sus filtros.
 * En Android no hay URL, así que no se configura.
 */
export const linking: LinkingOptions<AuthStackParamList> | undefined =
  Platform.OS === "web"
    ? { prefixes: [], config: { screens: { Explorar: "explorar" } } }
    : undefined;
