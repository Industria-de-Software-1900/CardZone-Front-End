import { useWindowDimensions } from "react-native";

export interface LandingLayout {
  width: number;
  isDesktop: boolean;
  isTablet: boolean;
  isMobile: boolean;
  horizontalPadding: number;
}

/**
 * Hook centralizado para los breakpoints responsivos de la landing page.
 */
export function useLandingLayout(desktopMinWidth = 960): LandingLayout {
  const { width } = useWindowDimensions();
  const isDesktop = width >= desktopMinWidth;
  const isMobile = width < 640;
  const isTablet = !isDesktop && !isMobile;
  const horizontalPadding = isDesktop ? 64 : isMobile ? 20 : 40;

  return {
    width,
    isDesktop,
    isTablet,
    isMobile,
    horizontalPadding,
  };
}

