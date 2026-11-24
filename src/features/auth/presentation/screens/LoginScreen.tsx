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
import { useLoginForm } from "../hooks/useLoginForm";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { iniciarSesion } = useDependenciasAuth();

  const alIniciarSesion = useCallback(() => {
    navigation.reset({
      index: 0,
      routes: [{ name: "Explorar" }],
    });
  }, [navigation]);

  const form = useLoginForm(iniciarSesion, alIniciarSesion);
  const passwordRef = useRef<React.ElementRef<typeof TextInput>>(null);

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        onLogin={() => {}}
        onExplorar={() => navigation.navigate("Explorar")}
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
                Iniciar Sesión
              </Text>

              <View style={styles.campos}>
                <TextField
                  label="Correo / Usuario"
                  placeholder="usuario@gmail.com"
                  value={form.datos.identificador}
                  onChangeText={(t) => form.cambiar("identificador", t)}
                  onBlur={() => form.alSalir("identificador")}
                  error={form.errores.identificador}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="username"
                  textContentType="username"
                  returnKeyType="next"
                  blurOnSubmit={false}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />

                <PasswordField
                  ref={passwordRef}
                  label="Contraseña"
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

              <ErrorMessage message={form.errorGeneral} />

              <View style={styles.accion}>
                <PrimaryButton
                  title="Iniciar Sesión"
                  loadingLabel="Iniciando sesión"
                  loading={form.enviando}
                  onPress={form.enviar}
                />
              </View>
            </View>

            <View style={styles.enlacesInferiores}>
              <Pressable
                onPress={() => navigation.navigate("Registro")}
                accessibilityRole="link"
                style={styles.enlace}
                hitSlop={8}
              >
                <Text style={styles.enlaceTexto}>Crear cuenta</Text>
              </Pressable>

              <Pressable
                onPress={() => navigation.navigate("RecuperarCuenta")}
                accessibilityRole="link"
                style={styles.enlace}
                hitSlop={8}
              >
                <Text style={styles.enlaceTexto}>Recuperar cuenta</Text>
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
  accion: {
    marginTop: spacing.xxl,
  },
  enlacesInferiores: {
    marginTop: spacing.xl,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  enlace: {
    paddingVertical: spacing.xs,
  },
  enlaceTexto: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.body,
  },
});
