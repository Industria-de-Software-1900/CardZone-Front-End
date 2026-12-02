import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  type ImageSourcePropType,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  HERO_NAV_ITEMS,
  type LandingSectionId,
} from "../../domain/landingContent";
import { landingColors, landingFonts } from "../theme/landingTokens";
import { LandingLogo } from "./LandingLogo";

interface HeroNavbarProps {
  logo?: ImageSourcePropType;
  isDesktop: boolean;
  isMobile: boolean;
  horizontalPadding: number;
  onNavigateSection?: (section: LandingSectionId) => void;
  onRegister?: () => void;
  onLogin?: () => void;
}

/**
 * Barra de navegación superior de la landing page.
 * Respeta el área segura de dispositivos móviles y provee menú desplegable en móvil.
 */
export function HeroNavbar({
  logo,
  isDesktop,
  isMobile,
  horizontalPadding,
  onNavigateSection,
  onRegister,
  onLogin,
}: HeroNavbarProps) {
  const insets = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(false);

  const safeTop = Math.max(insets.top, Platform.OS === "android" ? 24 : 0);
  const paddingTop = safeTop + (Platform.OS === "web" ? 8 : 6);

  const handleSectionPress = (section: LandingSectionId) => {
    setMenuOpen(false);
    onNavigateSection?.(section);
  };

  return (
    <View style={[styles.wrapper, { paddingTop }]}>
      <View style={[styles.nav, { paddingHorizontal: horizontalPadding }]}>
        <Pressable
          onPress={() => handleSectionPress("inicio")}
          accessibilityRole="button"
          accessibilityLabel="Ir al inicio"
        >
          <LandingLogo source={logo} size={isMobile ? 22 : 28} />
        </Pressable>

        {isDesktop ? (
          <View style={styles.navRight}>
            {HERO_NAV_ITEMS.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => handleSectionPress(item.id)}
                accessibilityRole="button"
                hitSlop={6}
              >
                <Text style={styles.navLink}>{item.label}</Text>
              </Pressable>
            ))}
            <Pressable
              onPress={onRegister}
              accessibilityRole="button"
              hitSlop={6}
            >
              <Text style={styles.registerLink}>Crear cuenta</Text>
            </Pressable>
            <Pressable
              style={styles.loginBtn}
              onPress={onLogin}
              accessibilityRole="button"
            >
              <Text style={styles.loginTxt}>Iniciar Sesión</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.navRightMobile}>
            <Pressable
              style={[styles.loginBtn, styles.loginBtnMobile]}
              onPress={onRegister}
              accessibilityRole="button"
            >
              <Text style={styles.loginTxt}>Crear cuenta</Text>
            </Pressable>
            <Pressable
              onPress={() => setMenuOpen((prev) => !prev)}
              accessibilityRole="button"
              accessibilityLabel={
                menuOpen
                  ? "Cerrar menú de navegación"
                  : "Abrir menú de navegación"
              }
              hitSlop={8}
            >
              <Ionicons
                name={menuOpen ? "close" : "menu"}
                size={28}
                color={landingColors.white}
              />
            </Pressable>
          </View>
        )}
      </View>

      {!isDesktop && menuOpen ? (
        <View
          style={[styles.mobileMenu, { paddingHorizontal: horizontalPadding }]}
        >
          {HERO_NAV_ITEMS.map((item) => (
            <Pressable
              key={item.id}
              style={styles.mobileMenuItem}
              onPress={() => handleSectionPress(item.id)}
              accessibilityRole="button"
            >
              <Text style={styles.mobileMenuText}>{item.label}</Text>
            </Pressable>
          ))}
          <View style={styles.mobileMenuActions}>
            <Pressable
              style={styles.mobileActionOutline}
              onPress={() => {
                setMenuOpen(false);
                onLogin?.();
              }}
              accessibilityRole="button"
            >
              <Text style={styles.mobileActionOutlineText}>Iniciar Sesión</Text>
            </Pressable>
            <Pressable
              style={styles.mobileActionPrimary}
              onPress={() => {
                setMenuOpen(false);
                onRegister?.();
              }}
              accessibilityRole="button"
            >
              <Text style={styles.mobileActionPrimaryText}>Crear cuenta</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    zIndex: 10,
  },
  nav: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  navRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 24,
  },
  navRightMobile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  navLink: {
    fontFamily: landingFonts.body,
    fontSize: 13,
    color: landingColors.muted,
  },
  registerLink: {
    fontFamily: landingFonts.display,
    fontSize: 13,
    color: landingColors.cyan,
  },
  loginBtn: {
    backgroundColor: landingColors.cyan,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 999,
  },
  loginBtnMobile: {
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  loginTxt: {
    fontFamily: landingFonts.display,
    fontSize: 13,
    color: "#04121A",
  },
  mobileMenu: {
    backgroundColor: "rgba(10, 14, 28, 0.96)",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: landingColors.borderLight,
    paddingVertical: 16,
    gap: 12,
  },
  mobileMenuItem: {
    paddingVertical: 6,
  },
  mobileMenuText: {
    fontFamily: landingFonts.body,
    fontSize: 15,
    color: landingColors.white,
  },
  mobileMenuActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  mobileActionOutline: {
    flex: 1,
    borderWidth: 1,
    borderColor: landingColors.borderLight,
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: "center",
  },
  mobileActionOutlineText: {
    fontFamily: landingFonts.body,
    fontSize: 13,
    color: landingColors.white,
  },
  mobileActionPrimary: {
    flex: 1,
    backgroundColor: landingColors.cyan,
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: "center",
  },
  mobileActionPrimaryText: {
    fontFamily: landingFonts.display,
    fontSize: 13,
    color: "#04121A",
  },
});
