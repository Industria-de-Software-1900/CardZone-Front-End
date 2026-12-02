import type { Ionicons } from "@expo/vector-icons";

export type LandingSectionId = "inicio" | "explorar" | "publicar" | "comunidad";

export interface LandingNavItem {
  id: LandingSectionId;
  label: string;
}

export const HERO_NAV_ITEMS: readonly LandingNavItem[] = [
  { id: "inicio", label: "Inicio" },
  { id: "explorar", label: "Explorar" },
  { id: "publicar", label: "Publicar" },
  { id: "comunidad", label: "Comunidad" },
];

export const MISSION_VISION_COPY = {
  missionTitle: "Misión",
  missionBody:
    "Facilitar e impulsar el intercambio en la cultura geek mediante un marketplace transparente, intuitivo y confiable. Conectamos a coleccionistas con piezas únicas a precios justos, simplificando la compra, venta y descubrimiento de artículos de colección mientras potenciamos la pasión compartida.",
  visionTitle: "Visión",
  visionBody:
    "Ser el ecosistema de referencia para la comunidad coleccionista geek: un espacio donde las conexiones humanas, el descubrimiento de piezas extraordinarias y el aprendizaje compartido transforman el coleccionismo en una cultura viva, inclusiva y duradera.",
} as const;

export const EXPLORE_CAPTIONS: readonly string[] = [
  "Encuentra tu Próxima Joya",
  "Conecta con otros coleccionistas",
  "Compra y vende",
];

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

export interface TrustFeatureItem {
  title: string;
  text: string;
  icon: IoniconName;
  iconColor: string;
  tint: string;
}

export const TRUST_FEATURES: readonly TrustFeatureItem[] = [
  {
    title: "Zona Protegida",
    text: "Una propuesta para aportar confianza a las transacciones mediante un proceso de pago y entrega claras y mecanismos para atender posibles inconvenientes.",
    icon: "shield-checkmark-outline",
    iconColor: "#C9B6FF",
    tint: "rgba(139,92,246,0.28)",
  },
  {
    title: "Estados claros y estandarizados",
    text: "Desde artículos nuevos hasta piezas con señales de uso, las condiciones definidas ayudan a comparar publicaciones y saber qué esperar de cada producto.",
    icon: "layers-outline",
    iconColor: "#9FD8FF",
    tint: "rgba(34,140,230,0.25)",
  },
  {
    title: "Reputación y Calificaciones",
    text: "Conoce la experiencia de otros compradores, consulta las valoraciones de los vendedores y toma decisiones con más información antes de realizar una compra.",
    icon: "star-outline",
    iconColor: "#9FD8FF",
    tint: "rgba(34,140,230,0.25)",
  },
];

export interface ItemConditionBadge {
  label: string;
  pill: string;
  fg: string;
  bg: string;
  bd: string;
}

export const ITEM_CONDITIONS: readonly ItemConditionBadge[] = [
  {
    label: "Nuevo",
    pill: "Nuevo",
    fg: "#7CFFB0",
    bg: "rgba(16,185,90,0.25)",
    bd: "#22C55E",
  },
  {
    label: "Excelente",
    pill: "Excelente",
    fg: "#9FD0FF",
    bg: "rgba(37,99,235,0.35)",
    bd: "#3B82F6",
  },
  {
    label: "Bueno",
    pill: "Bueno",
    fg: "#FFD27A",
    bg: "rgba(217,119,6,0.3)",
    bd: "#F59E0B",
  },
  {
    label: "Aceptable",
    pill: "Aceptable",
    fg: "#C9B6FF",
    bg: "rgba(124,58,237,0.35)",
    bd: "#8B5CF6",
  },
];

export interface PlatformFeatureItem {
  title: string;
  text: string;
  icon: IoniconName;
}

export const PLATFORM_FEATURES: readonly PlatformFeatureItem[] = [
  {
    title: "Lista de Deseos",
    icon: "heart-outline",
    text: "Guarda tus cartas, videojuegos o artículos favoritos y mantén tu colección siempre en mente.",
  },
  {
    title: "Alerta de precios",
    icon: "notifications-outline",
    text: "Recibe notificaciones cuando los artículos de tu interés bajen de precio.",
  },
  {
    title: "Seguimiento de artículos",
    icon: "search-outline",
    text: "Mantente al tanto de tus publicaciones y de lo que estás viendo o comprando.",
  },
  {
    title: "Gestión de colecciones",
    icon: "grid-outline",
    text: "Organiza, clasifica y lleva control de todo lo que tienes en una sola plataforma.",
  },
  {
    title: "TCG",
    icon: "albums-outline",
    text: "Cartas coleccionables de tus franquicias favoritas. Desde clásicos hasta las últimas ediciones.",
  },
  {
    title: "Artículos geek",
    icon: "game-controller-outline",
    text: "Figuras, accesorios, ropa y más. Todo lo que hace única tu pasión por la cultura geek.",
  },
];

export interface PlatformBannerItem {
  title: string;
  flex: number;
  ratio: number;
}

export const PLATFORM_BANNERS: readonly PlatformBannerItem[] = [
  { title: "Videojuegos", flex: 215, ratio: 215 / 128 },
  { title: "Comunidad de coleccionistas", flex: 297, ratio: 297 / 178 },
  { title: "Cartas coleccionables", flex: 242, ratio: 242 / 145 },
];

