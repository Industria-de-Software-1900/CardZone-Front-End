import React from "react";
import { StyleSheet, Text } from "react-native";
import { colors, fontSizes, fonts } from "../theme/tokens";

export function Logotipo() {
  return (
    <Text
      style={styles.logo}
      accessibilityRole="header"
      accessibilityLabel="CardZone"
    >
      CARD<Text style={styles.zone}>ZONE</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  logo: {
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
    color: colors.text,
    letterSpacing: 0.5,
  },
  zone: { color: colors.primary },
});
