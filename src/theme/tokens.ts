/**
 * Tokens de diseño para CardZone
 * Basados en la guía de estilos: fuentes y paleta de colores oficial.
 */
export const colors = {
  // Marca
  primary: "#0799F5", // Marca/Azul: Botones, precios, enlaces
  // Fondos
  background: "#080A0D", // Fondo/Principal: Fondo de pantallas
  surface: "#11151C", // Fondo/Panel: Tarjetas y barras
  border: "#1F2937", // Fondo/Borde: Líneas y contornos
  inputBackground: "#080A0D", // Fondo de inputs
  // Textos
  text: "#FFFFFF", // Texto/Principal: Títulos y texto importante
  textSecondary: "#9CA3AF", // Texto/Secundario: Descripciones y ciudad
  placeholder: "#6B7280",
  onPrimary: "#FFFFFF",
  // Estados
  trade: "#15803D", // Estado/Trade: Etiqueta “Acepta trade”
  condition: "#EAB308", // Estado/Condición: Etiqueta NM, LP
  error: "#EF4444", // Estado/Error: Mensajes de error
  errorText: "#EF4444",
  success: "#15803D",
  // Superposiciones (visor de fotos, controles sobre imágenes)
  visorFondo: "#000000",
  overlay: "rgba(8,10,13,0.7)",
  overlayTenue: "rgba(255,255,255,0.15)",
  indicador: "rgba(255,255,255,0.35)",
} as const;

/**
 * Escala de condición (HU-04.1): del mejor nivel (1) al peor (5), igual para
 * cartas (NM→DMG) y videojuegos (Sellado→Solo medio). Texto encima: `colors.background`.
 * PENDIENTE: confirmar los hex con Figma (Estado/Condición).
 */
export const coloresCondicion = {
  1: "#22C55E",
  2: "#84CC16",
  3: "#EAB308",
  4: "#F97316",
  5: "#EF4444",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;
export const radius = { sm: 8, md: 12, lg: 16, card: 24, pill: 999 } as const;

/**
 * Tipografías de Google Fonts:
 * - Orbitron (Black 900, Bold 700)
 * - Montserrat (Regular 400, SemiBold 600, Bold 700)
 */
export const fonts = {
  h1: "Orbitron_900Black",
  h2: "Orbitron_700Bold",
  price: "Orbitron_700Bold",
  body: "Montserrat_400Regular",
  bodySmall: "Montserrat_400Regular",
  label: "Montserrat_600SemiBold",
  button: "Montserrat_700Bold",

  // Alias para retrocompatibilidad
  display: "Orbitron_900Black",
  semibold: "Montserrat_600SemiBold",
  bold: "Montserrat_700Bold",
} as const;

export const fontSizes = {
  h1: 28,
  h2: 20,
  price: 16,
  body: 14,
  bodySmall: 12,
  label: 12,
  button: 14,

  /** Iconos de texto (♡, ‹, ✕) y precio destacado del detalle. */
  icon: 22,
  iconSmall: 18,
  priceLarge: 26,

  // Alias para retrocompatibilidad
  title: 28,
  small: 12,
  logo: 20,
} as const;

/** Tamaños fijos de elementos decorativos. */
export const sizes = {
  avatar: 52,
  punto: 8,
  miniatura: 88,
  /** Foto enviada dentro de una burbuja de chat. */
  fotoMensaje: 200,
  /** Contador de mensajes no leídos. */
  insignia: 20,
} as const;

/** Tamaño mínimo de zona táctil según lineamientos de accesibilidad. */
export const MIN_TOUCH = 48;
