import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
  const insets = useSafeAreaInsets();
  const [identificador, setIdentificador] = useState("");
  const [enviado, setEnviado] = useState(false);

  const manejarEnvio = () => {
    if (identificador.trim()) {
      setEnviado(true);
    }
  };

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        onExplorar={() => navigation.navigate("Explorar")}
        onBuscar={(q) => navigation.navigate("Explorar", { q })}
        onLogin={() => navigation.navigate("Login")}
      />

      <KeyboardAvoidingView
        style={styles.tecladoContenedor}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.md },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.columna}>
            <View style={styles.tarjeta}>
              <Text style={styles.titulo} accessibilityRole="header">
                Recuperar Cuenta
              </Text>

              {enviado ? (
                <View style={styles.exitoContenedor}>
                  <Text style={styles.exitoTitulo}>
                    ¡Instrucciones enviadas!
                  </Text>
                  <Text style={styles.exitoTexto}>
                    Si los datos coinciden con una cuenta registrada, recibirás
                    un enlace para restablecer tu contraseña.
                  </Text>
                  <View style={styles.accion}>
                    <PrimaryButton
                      title="Volver a Iniciar Sesión"
                      onPress={() => navigation.navigate("Login")}
                    />
                  </View>
                </View>
              ) : (
                <>
                  <Text style={styles.descripcion}>
                    Ingresa tu correo electrónico o nombre de usuario y te
                    enviaremos instrucciones para restablecer tu contraseña.
                  </Text>

                  <View style={styles.campos}>
                    <TextField
                      label="Correo /Usuario"
                      placeholder="Ej. usuario@correo.com"
                      value={identificador}
                      onChangeText={setIdentificador}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>

                  <View style={styles.accion}>
                    <PrimaryButton
                      title="Enviar Instrucciones"
                      disabled={!identificador.trim()}
                      onPress={manejarEnvio}
                    />
                  </View>

                  <Pressable
                    onPress={() => navigation.navigate("Login")}
                    accessibilityRole="link"
                    style={styles.enlaceVolver}
                    hitSlop={8}
                  >
                    <Text style={styles.enlaceVolverTexto}>
                      ← Volver a Iniciar Sesión
                    </Text>
                  </Pressable>
                </>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  tecladoContenedor: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  columna: { width: "100%", maxWidth: 440, alignSelf: "center" },
  tarjeta: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
    width: "100%",
    ...(Platform.OS === "web"
      ? { boxShadow: "0 8px 30px rgba(0, 0, 0, 0.45)" }
      : { elevation: 6 }),
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h1,
    marginBottom: spacing.md,
    textAlign: "left",
  },
  descripcion: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    marginBottom: spacing.xl,
    lineHeight: 20,
  },
  campos: { gap: spacing.lg },
  accion: { marginTop: spacing.xxl },
  enlaceVolver: {
    marginTop: spacing.xl,
    alignSelf: "flex-start",
  },
  enlaceVolverTexto: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.body,
  },
  exitoContenedor: {
    paddingVertical: spacing.lg,
  },
  exitoTitulo: {
    color: colors.success,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
    marginBottom: spacing.sm,
  },
  exitoTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    lineHeight: 22,
  },
});
