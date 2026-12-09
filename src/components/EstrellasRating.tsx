import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface EstrellasRatingProps {
  valor: number;
  maximo?: number;
  tamano?: number;
}

export function EstrellasRating({
  valor,
  maximo = 5,
  tamano = 22,
}: EstrellasRatingProps) {
  const llenas = Math.max(0, Math.min(maximo, Math.round(valor)));

  return (
    <View
      style={styles.fila}
      accessibilityLabel={`${llenas} de ${maximo} estrellas`}
    >
      {Array.from({ length: maximo }).map((_, idx) => {
        const activa = idx < llenas;
        return (
          <Text
            key={idx}
            style={[
              styles.estrella,
              { fontSize: tamano, color: activa ? "#FFFFFF" : "#8E96A4" },
            ]}
          >
            {activa ? "★" : "☆"}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginVertical: 4,
  },
  estrella: {
    lineHeight: 24,
  },
});
