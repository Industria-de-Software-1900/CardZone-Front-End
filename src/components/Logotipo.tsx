import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { colors, fontSizes, fonts } from '../theme/tokens';

export function Logotipo() {
  return (
    <Text style={styles.logo} accessibilityRole="header" accessibilityLabel="CardZone">
      CARD<Text style={styles.zone}>ZONE</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  logo: { fontFamily: fonts.display, fontSize: fontSizes.logo, color: colors.text, letterSpacing: 1 },
  zone: { color: colors.primary },
});
