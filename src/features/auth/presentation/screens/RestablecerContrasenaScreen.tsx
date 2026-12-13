import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TextField } from "../../../../components/TextField";
import { TopNavBar } from "../../../../components/TopNavBar";
import type { AuthStackParamList } from "../../../../navigation/types";
import { spacing } from "../../../../theme/tokens";
import { useDependenciasCuenta } from "../../../cuenta/presentation/DependenciasCuenta";
import { useRestablecerContrasena } from "../../../cuenta/presentation/hooks/useRecuperacion";
import { PasswordRequirements } from "../components/PasswordRequirements";
import { estilosTarjetaCuenta as styles } from "./RecuperarCuentaScreen";

type Props = NativeStackScreenProps<
  AuthStackParamList,
  "RestablecerContrasena"
>;

export const AVISO_CONTRASENA_CAMBIADA =
  "Tu contraseña se cambió. Inicia sesión con la nueva.";

/** Se abre desde el enlace del correo: /restablecer-contrasena?correo=…&token=… */
export function RestablecerContrasenaScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const r = useRestablecerContrasena(
    useDependenciasCuenta(),
    route.params?.correo ?? "",
    route.params?.token ?? "",
    () =>
      navigation.reset({
        index: 0,
        routes: [
          { name: "Login", params: { aviso: AVISO_CONTRASENA_CAMBIADA } },
        ],
      }),
  );

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        onExplorar={() => navigation.navigate("Explorar")}
        onBuscar={(q) => navigation.navigate("Busqueda", { q })}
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
        >
          <View style={styles.columna}>
            <View style={styles.tarjeta}>
              <Text style={styles.titulo} accessibilityRole="header">
                Nueva contraseña
              </Text>

              {r.enlaceInvalido ? (
                <>
                  <Text style={styles.descripcion} accessibilityRole="alert">
                    {r.error ??
                      "El enlace venció o ya no es válido. Pide uno nuevo."}
                  </Text>
                  <PrimaryButton
                    title="Pedir otro enlace"
                    onPress={() => navigation.replace("RecuperarCuenta")}
                  />
                </>
              ) : (
                <>
                  <Text style={styles.descripcion}>
                    Elige una contraseña nueva para tu cuenta.
                  </Text>
                  <View style={{ gap: spacing.lg }}>
                    <View>
                      <TextField
                        label="Nueva contraseña"
                        value={r.contrasena}
                        onChangeText={r.setContrasena}
                        error={r.errores.contrasena}
                        secureTextEntry
                        autoComplete="new-password"
                        autoCapitalize="none"
                      />
                      <PasswordRequirements contrasena={r.contrasena} />
                    </View>
                    <TextField
                      label="Confirmar contraseña"
                      value={r.confirmacion}
                      onChangeText={r.setConfirmacion}
                      error={r.errores.confirmacion}
                      secureTextEntry
                      autoComplete="new-password"
                      autoCapitalize="none"
                      onSubmitEditing={() => void r.enviar()}
                    />
                  </View>
                  {r.error ? (
                    <Text style={styles.error} accessibilityRole="alert">
                      {r.error}
                    </Text>
                  ) : null}
                  <View style={styles.accion}>
                    <PrimaryButton
                      title="Cambiar contraseña"
                      loading={r.enviando}
                      onPress={() => void r.enviar()}
                    />
                  </View>
                </>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
