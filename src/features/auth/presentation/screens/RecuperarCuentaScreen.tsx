import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TextField } from "../../../../components/TextField";
import { TopNavBar } from "../../../../components/TopNavBar";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";

type Props = NativeStackScreenProps<AuthStackParamList, "RecuperarCuenta">;

export function RecuperarCuentaScreen({ navigation }: Props) {
  const [correo, setCorreo] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [enviado, setEnviado] = useState(false);

  const manejarEnviar = () => {
    if (!correo.trim() || !correo.includes("@")) {
      setError("Ingrese un correo electrónico válido.");
      return;
    }
    setError(undefined);
    setEnviado(true);
  };

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        onLogin={() => navigation.navigate("Login")}
        onExplorar={() => navigation.navigate("Explorar")}
      />

      <View style={styles.contenido}>
        <View style={styles.columna}>
          <View style={styles.tarjeta}>
            <Text style={styles.titulo} accessibilityRole="header">
              Recuperar Cuenta
            </Text>

            <Text style={styles.descripcion}>
              Ingresa el correo asociado a tu cuenta para recibir un enlace de
              restablecimiento.
            </Text>

            <TextField
              label="Correo electrónico"
              placeholder="usuario@gmail.com"
              value={correo}
              onChangeText={(t) => {
                setCorreo(t);
                setError(undefined);
              }}
              error={error}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            {enviado ? (
              <Text style={styles.confirmacion} accessibilityRole="alert">
                Si el correo está registrado, recibirás instrucciones en unos
                minutos.
              </Text>
            ) : null}

            <View style={styles.accion}>
              <PrimaryButton title="Enviar enlace" onPress={manejarEnviar} />
            </View>
          </View>

          <Pressable
            onPress={() => navigation.navigate("Login")}
            accessibilityRole="link"
            style={styles.enlaceVolver}
            hitSlop={8}
          >
            <Text style={styles.enlaceTexto}>Volver a Iniciar Sesión</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contenido: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  columna: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
  },
  tarjeta: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
    ...(Platform.OS === "web"
      ? { boxShadow: "0 8px 30px rgba(0, 0, 0, 0.45)" }
      : { elevation: 6 }),
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h1,
    marginBottom: spacing.md,
  },
  descripcion: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    marginBottom: spacing.xl,
  },
  confirmacion: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.bodySmall,
    marginTop: spacing.md,
  },
  accion: {
    marginTop: spacing.xl,
  },
  enlaceVolver: {
    marginTop: spacing.xl,
    alignSelf: "flex-start",
    paddingVertical: spacing.xs,
  },
  enlaceTexto: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.body,
  },
});
