import type { CatalogosPublicacion } from "../domain/entities/CatalogosPublicacion";

/**
 * Catálogos locales de respaldo para mantener operativa la pantalla
 * cuando el backend aún no responde o está sin conexión.
 */
export const CATALOGOS_PUBLICACION_RESPALDO: CatalogosPublicacion = {
  juegos: [
    { id: "pokemon", etiqueta: "Pokémon" },
    { id: "yugioh", etiqueta: "Yu-Gi-Oh!" },
    { id: "mtg", etiqueta: "Magic: The Gathering" },
    { id: "one-piece", etiqueta: "One Piece" },
    { id: "dragon-ball", etiqueta: "Dragon Ball Super" },
  ],
  idiomas: [
    { id: "es", etiqueta: "Español" },
    { id: "en", etiqueta: "Inglés" },
    { id: "jp", etiqueta: "Japonés" },
    { id: "pt", etiqueta: "Portugués" },
  ],
  condiciones: [
    { id: "mint", etiqueta: "Mint" },
    { id: "nm", etiqueta: "Near Mint (NM)" },
    { id: "lp", etiqueta: "Lightly Played (LP)" },
    { id: "mp", etiqueta: "Moderately Played (MP)" },
    { id: "hp", etiqueta: "Heavily Played (HP)" },
  ],
  plataformas: [
    { id: "ps5", etiqueta: "PlayStation 5" },
    { id: "ps4", etiqueta: "PlayStation 4" },
    { id: "switch", etiqueta: "Nintendo Switch" },
    { id: "xbox-series", etiqueta: "Xbox Series X|S" },
    { id: "n64", etiqueta: "Nintendo 64" },
    { id: "gamecube", etiqueta: "Nintendo GameCube" },
    { id: "nes", etiqueta: "NES / SNES" },
  ],
  regiones: [
    { id: "ntsc-u", etiqueta: "NTSC-U (América)" },
    { id: "pal", etiqueta: "PAL (Europa)" },
    { id: "ntsc-j", etiqueta: "NTSC-J (Japón)" },
    { id: "region-free", etiqueta: "Region Free" },
  ],
  contenidos: [
    { id: "cib", etiqueta: "Completo en caja (CIB)" },
    { id: "sellado", etiqueta: "Sellado / Nuevo" },
    { id: "suelto", etiqueta: "Solo disco o cartucho" },
    { id: "sin-manual", etiqueta: "Caja y disco/cartucho (sin manual)" },
  ],
};
