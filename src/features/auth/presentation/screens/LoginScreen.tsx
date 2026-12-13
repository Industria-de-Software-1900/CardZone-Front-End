import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { PasswordField } from "../../../../components/PasswordField";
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
import { useDependenciasAuth } from "../DependenciasAuth";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import { useLoginForm } from "../hooks/useLoginForm";
import type { TokensAuth } from "../../domain/entities/CredencialesLogin";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export function LoginScreen({ navigation, route }: Props) {
  const siguiente = route.params?.siguiente;
  const insets = useSafeAreaInsets();
  const { iniciarSesion: iniciarSesionUseCase } = useDependenciasAuth();
  const { iniciarSesion: guardarSesionEnContexto } = useAuthState();

  const passwordRef = useRef<React.ElementRef<typeof TextInput>>(null);

  const alExito = useCallback(
    async (tokens: TokensAuth) => {
      await guardarSesionEnContexto(tokens);
      // Tras el registro sigue la verificación de contacto (HU-01.4); si no, Explorar.
      navigation.replace(siguiente ?? "Explorar");
    },
    [guardarSesionEnContexto, navigation, siguiente],
  );

  const form = useLoginForm(iniciarSesionUseCase, alExito);

  // Formato MM:SS para cuenta regresiva si está bloqueado por 429
  const formatearSegundos = (segundos?: number): string => {
    if (!segundos) return "";
    const min = Math.floor(segundos / 60);
    const seg = segundos % 60;
    return `${min}:${seg < 10 ? "0" : ""}${seg}`;
  };

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        onExplorar={() => navigation.navigate("Explorar")}
        onBuscar={(q) => navigation.navigate("Busqueda", { q })}
        onLogin={() => {}}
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
            {/* Tarjeta de Inicio de Sesión según mockup Figma */}
            <View style={styles.tarjeta}>
              <Text style={styles.titulo} accessibilityRole="header">
                Iniciar Sesion
              </Text>
              {route.params?.aviso ? (
                <Text style={styles.aviso} accessibilityRole="alert">
                  {route.params.aviso}
                </Text>
              ) : null}

              <View style={styles.campos}>
                {/* 1. Correo /Usuario */}
                <TextField
                  label="Correo /Usuario"
                  placeholder="Usuario1"
                  value={form.datos.usuarioCorreo}
                  onChangeText={(t) => form.cambiar("usuarioCorreo", t)}
                  onBlur={() => form.alSalir("usuarioCorreo")}
                  error={form.errores.usuarioCorreo}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="username"
                  returnKeyType="next"
                  blurOnSubmit={false}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />

                {/* 2. Password */}
                <PasswordField
                  ref={passwordRef}
                  label="Password"
                  placeholder="*********"
                  value={form.datos.contrasena}
                  onChangeText={(t) => form.cambiar("contrasena", t)}
                  onBlur={() => form.alSalir("contrasena")}
                  error={form.errores.contrasena}
                  autoComplete="password"
                  textContentType="password"
                  returnKeyType="done"
                  onSubmitEditing={form.enviar}
                />
              </View>

              {/* Mensaje de error general (401: Usuario o contraseña incorrectos, 429: Bloqueado) */}
              {form.errorGeneral ? (
                <View style={styles.errorContenedor}>
                  <ErrorMessage message={form.errorGeneral} />
                  {form.segundosRestantes ? (
                    <Text style={styles.tiempoRestante}>
                      Tiempo restante:{" "}
                      {formatearSegundos(form.segundosRestantes)}
                    </Text>
                  ) : null}
                </View>
              ) : null}

              {/* Botón Entrar */}
              <View style={styles.accion}>
                <PrimaryButton
                  title="Entrar"
                  loadingLabel="Iniciando sesión"
                  loading={form.enviando}
                  disabled={Boolean(
                    form.segundosRestantes && form.segundosRestantes > 0,
                  )}
                  onPress={form.enviar}
                />
              </View>

              {/* Enlace Recuperar Cuenta */}
              <Pressable
                onPress={() => navigation.navigate("RecuperarCuenta")}
                accessibilityRole="link"
                style={styles.enlaceRecuperar}
                hitSlop={8}
              >
                <Text style={styles.enlaceRecuperarTexto}>
                  Recuperar Cuenta
                </Text>
              </Pressable>
            </View>

            {/* Enlace a Crear Cuenta */}
            <View style={styles.pieCrearCuenta}>
              <Text style={styles.pieTexto}>¿No tienes una cuenta?</Text>
              <Pressable
                onPress={() => navigation.navigate("Registro")}
                accessibilityRole="link"
                style={styles.enlaceCrearCuenta}
                hitSlop={8}
              >
                <Text style={styles.enlaceCrearCuentaTexto}>Crear cuenta</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tecladoContenedor: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: spacing.xl,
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
    width: "100%",
    ...(Platform.OS === "web"
      ? {
          boxShadow: "0 8px 30px rgba(0, 0, 0, 0.45)",
        }
      : {
          elevation: 6,
        }),
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h1,
    marginBottom: spacing.xxl,
    textAlign: "left",
    letterSpacing: 0.5,
  },
  campos: {
    gap: spacing.xl,
  },
  aviso: {
    color: colors.success,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.bodySmall,
    marginTop: -spacing.lg,
    marginBottom: spacing.lg,
  },
  errorContenedor: {
    marginTop: spacing.md,
  },
  tiempoRestante: {
    color: colors.errorText,
    fontFamily: fonts.label,
    fontSize: fontSizes.small,
    marginTop: spacing.xs,
  },
  accion: {
    marginTop: spacing.xxl,
  },
  enlaceRecuperar: {
    marginTop: spacing.lg,
    alignSelf: "flex-start",
  },
  enlaceRecuperarTexto: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.body,
  },
  pieCrearCuenta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    marginTop: spacing.xl,
  },
  pieTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  enlaceCrearCuenta: {
    paddingVertical: spacing.xs,
  },
  enlaceCrearCuentaTexto: {
    color: colors.primary,
    fontFamily: fonts.bold,
    fontSize: fontSizes.body,
  },
});
