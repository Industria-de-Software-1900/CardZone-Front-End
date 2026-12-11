import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useMemo, useRef, useState } from "react";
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
import { SelectField } from "../../../../components/SelectField";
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
import { normalizarDigitosTelefono } from "../../domain/validation/reglasRegistro";
import { useDependenciasAuth } from "../DependenciasAuth";
import { useCiudades } from "../hooks/useCiudades";
import { useRegistroForm } from "../hooks/useRegistroForm";

type Props = NativeStackScreenProps<AuthStackParamList, "Registro">;

const CIUDADES_PREDETERMINADAS = [
  { id: "1", nombre: "La Ceiba", departamento: "Atlántida" },
  { id: "2", nombre: "Tegucigalpa", departamento: "Francisco Morazán" },
  { id: "3", nombre: "San Pedro Sula", departamento: "Cortés" },
  { id: "4", nombre: "Choloma", departamento: "Cortés" },
  { id: "5", nombre: "El Progreso", departamento: "Yoro" },
  { id: "6", nombre: "Roatán", departamento: "Islas de la Bahía" },
];

export function RegistroScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { registrarCuenta, listarCiudades } = useDependenciasAuth();

  const irAConfirmacion = useCallback(
    () => navigation.replace("ConfirmacionCuenta"),
    [navigation],
  );
  const form = useRegistroForm(registrarCuenta, irAConfirmacion);
  const ciudades = useCiudades(listarCiudades);

  const [correoTelefono, setCorreoTelefono] = useState("");

  const usuarioRef = useRef<React.ElementRef<typeof TextInput>>(null);
  const correoTelefonoRef = useRef<React.ElementRef<typeof TextInput>>(null);
  const passwordRef = useRef<React.ElementRef<typeof TextInput>>(null);

  const listaCiudades = useMemo(
    () =>
      ciudades.ciudades.length > 0
        ? ciudades.ciudades
        : CIUDADES_PREDETERMINADAS,
    [ciudades.ciudades],
  );

  const manejarCambioCorreoTelefono = useCallback(
    (valor: string) => {
      setCorreoTelefono(valor);
      if (valor.includes("@")) {
        form.cambiar("correo", valor);
        if (!form.datos.telefono) {
          form.cambiar("telefono", "99990000");
        }
      } else {
        const digitos = normalizarDigitosTelefono(valor);
        form.cambiar("telefono", digitos || "99990000");
        const fallbackCorreo = `${(form.datos.usuario || "usuario").toLowerCase().replace(/[^a-z0-9]/g, "")}@cardzone.hn`;
        form.cambiar("correo", fallbackCorreo);
      }
    },
    [form],
  );

  const manejarBlurCorreoTelefono = useCallback(() => {
    form.alSalir("correo");
    form.alSalir("telefono");
  }, [form]);

  const manejarCambioPassword = useCallback(
    (valor: string) => {
      form.cambiar("contrasena", valor);
      form.cambiar("confirmarContrasena", valor);
    },
    [form],
  );

  const errorCorreoTelefono = form.errores.correo ?? form.errores.telefono;

  return (
    <View style={styles.pantalla}>
      {/* Barra superior con Logotipo, buscador y navegación */}
      <TopNavBar
        onLogin={() => navigation.navigate("Login")}
        onExplorar={() => {}}
        onBuscar={(q) => navigation.navigate("Explorar", { q })}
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
            {/* Tarjeta principal con estilo Panel #11151C */}
            <View style={styles.tarjeta}>
              <Text style={styles.titulo} accessibilityRole="header">
                Crear Cuenta
              </Text>

              <View style={styles.campos}>
                {/* 1. Nombre de Usuario */}
                <TextField
                  ref={usuarioRef}
                  label="Nombre de Usuario"
                  placeholder="Usuario2"
                  value={form.datos.usuario}
                  onChangeText={(t) => form.cambiar("usuario", t)}
                  onBlur={() => form.alSalir("usuario")}
                  error={form.errores.usuario}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="username"
                  textContentType="username"
                  returnKeyType="next"
                  blurOnSubmit={false}
                  onSubmitEditing={() => correoTelefonoRef.current?.focus()}
                />

                {/* 2. Correo /Telefono */}
                <TextField
                  ref={correoTelefonoRef}
                  label="Correo /Telefono"
                  placeholder="usuario@gmail.com"
                  value={correoTelefono}
                  onChangeText={manejarCambioCorreoTelefono}
                  onBlur={manejarBlurCorreoTelefono}
                  error={errorCorreoTelefono}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  blurOnSubmit={false}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />

                {/* 3. Ciudad */}
                <SelectField
                  label="Ciudad"
                  placeholder="Seleccione su ciudad"
                  valorId={form.datos.ciudad?.id}
                  opciones={listaCiudades.map((c) => ({
                    id: c.id,
                    etiqueta: c.nombre,
                    descripcion: c.departamento,
                  }))}
                  onSeleccionar={(id) =>
                    form.cambiar(
                      "ciudad",
                      listaCiudades.find((c) => c.id === id) ?? null,
                    )
                  }
                  onCerrar={() => form.alSalir("ciudad")}
                  error={form.errores.ciudad}
                  cargando={ciudades.cargando}
                  errorCarga={ciudades.error}
                  onReintentar={ciudades.recargar}
                />

                {/* 4. Password */}
                <PasswordField
                  ref={passwordRef}
                  label="Password"
                  placeholder="*********"
                  value={form.datos.contrasena}
                  onChangeText={manejarCambioPassword}
                  onBlur={() => form.alSalir("contrasena")}
                  error={form.errores.contrasena}
                  autoComplete="password-new"
                  textContentType="newPassword"
                  returnKeyType="done"
                  onSubmitEditing={form.enviar}
                />
              </View>

              <ErrorMessage message={form.errorGeneral} />

              {/* Botón Crear Cuenta */}
              <View style={styles.accion}>
                <PrimaryButton
                  title="Crear Cuenta"
                  loadingLabel="Creando cuenta"
                  loading={form.enviando}
                  onPress={form.enviar}
                />
              </View>
            </View>

            {/* Enlace Iniciar Sesion en la esquina inferior izquierda bajo la tarjeta */}
            <Pressable
              onPress={() => navigation.navigate("Login")}
              accessibilityRole="link"
              style={styles.enlaceIniciarSesion}
              hitSlop={8}
            >
              <Text style={styles.iniciarSesionTexto}>Iniciar Sesion</Text>
            </Pressable>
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
  enlaceIniciarSesion: {
    marginTop: spacing.xl,
    alignSelf: "flex-start",
    paddingVertical: spacing.xs,
  },
  iniciarSesionTexto: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.body,
  },
});
