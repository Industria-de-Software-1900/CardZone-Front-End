import type { CatalogosPublicacion } from "../domain/entities/CatalogosPublicacion";

/**
 * Catálogos locales de respaldo para mantener operativa la pantalla
 * cuando el backend aún no responde o está sin conexión.
 *
 * Idiomas, regiones y condiciones usan los mismos valores que valida el backend.
 * Las categorías, los juegos y las plataformas dependen de ids de base de datos que no
 * se pueden adivinar: con el respaldo se puede llenar el formulario, pero no publicar.
 */
export const CATALOGOS_PUBLICACION_RESPALDO: CatalogosPublicacion = {
  categorias: [],
  juegos: [
    { id: "pokemon", etiqueta: "Pokémon" },
    { id: "yugioh", etiqueta: "Yu-Gi-Oh!" },
    { id: "mtg", etiqueta: "Magic: The Gathering" },
    { id: "one-piece", etiqueta: "One Piece" },
    { id: "dragon-ball", etiqueta: "Dragon Ball Super" },
  ],
  idiomas: [
    { id: "Español", etiqueta: "Español" },
    { id: "Inglés", etiqueta: "Inglés" },
    { id: "Japonés", etiqueta: "Japonés" },
  ],
  condicionesCarta: [
    { id: "NM", etiqueta: "Near Mint (NM)" },
    { id: "LP", etiqueta: "Lightly Played (LP)" },
    { id: "MP", etiqueta: "Moderately Played (MP)" },
    { id: "HP", etiqueta: "Heavily Played (HP)" },
    { id: "DMG", etiqueta: "Damaged (DMG)" },
  ],
  condicionesVideojuego: [
    { id: "SELLADO", etiqueta: "Nuevo sellado" },
    { id: "CIB", etiqueta: "Completo en caja (CIB)" },
    { id: "SIN_MANUAL", etiqueta: "Sin manual" },
    { id: "SOLO_MEDIO", etiqueta: "Solo disco o cartucho" },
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
    { id: "NTSC-U", etiqueta: "NTSC-U (América)" },
    { id: "PAL", etiqueta: "PAL (Europa)" },
    { id: "NTSC-J", etiqueta: "NTSC-J (Japón)" },
    { id: "Libre", etiqueta: "Región libre" },
  ],
  contenidos: [
    { id: "cib", etiqueta: "Completo en caja (CIB)" },
    { id: "sellado", etiqueta: "Sellado / Nuevo" },
    { id: "suelto", etiqueta: "Solo disco o cartucho" },
    { id: "sin-manual", etiqueta: "Caja y disco/cartucho (sin manual)" },
  ],
};
