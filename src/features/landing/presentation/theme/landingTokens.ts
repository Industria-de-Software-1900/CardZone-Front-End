import type { ViewStyle } from "react-native";

export const landingColors = {
  bgDark: "#070A12",
  bgTrust: "#080B13",
  bgSell: "#0A0E17",
  bgLight: "#FFFFFF",
  footer: "#0A0D14",
  panel: "#070B1E",
  ink: "#0B0F1A",
  white: "#FFFFFF",
  muted: "#8A93A6",
  mutedLight: "#6F82AE",
  subLight: "#B4BCCB",
  cyan: "#22D3EE",
  blue: "#0A8CFF",
  accentLight: "#2AA5E6",
  accentMedium: "#1A8FE8",
  neon: "#3B7BFF",
  neonTrust: "#2F6BFF",
  violet: "#8B5CF6",
  borderLight: "rgba(255,255,255,0.14)",
  lineDark: "rgba(11,15,26,0.28)",
  lineLight: "rgba(255,255,255,0.12)",
} as const;

export const landingFonts = {
  display: "SpaceGrotesk_700Bold",
  body: "SpaceGrotesk_500Medium",
  mono: "SpaceMono_400Regular",
  serif: "InstrumentSerif_400Regular_Italic",
} as const;

/** Crea estilo de sombra neón multiplataforma. */
export function createGlowStyle(
  color: string,
  radius: number,
  opacity = 0.7,
): ViewStyle {
  return {
    shadowColor: color,
    shadowOpacity: opacity,
    shadowRadius: radius,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  };
}

