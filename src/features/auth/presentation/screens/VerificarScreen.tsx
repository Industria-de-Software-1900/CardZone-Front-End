import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TopNavBar } from "../../../../components/TopNavBar";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";

export type CanalFaltante = "correo" | "telefono" | "ambos";

export interface VerificarRouteParams {
  canalFaltante?: CanalFaltante;
  aviso?: string;
  destinoTrasVerificar?: "Explorar" | "Perfil";
}

type Props = NativeStackScreenProps<AuthStackParamList, "Verificar">;

const LONGITUD_CODIGO = 6;
const SEGUNDOS_REENVIO = 60;

function describirCanal(canal: CanalFaltante): string {
  if (canal === "correo") return "Falta verificar: Correo electrónico";
  if (canal === "telefono") return "Falta verificar: Teléfono";
  return "Falta verificar: Correo electrónico y Teléfono";
}

export function VerificarScreen({ navigation, route }: Props) {
  const { estaAutenticado } = useAuthState();

  const params = (route.params ?? {}) as VerificarRouteParams;
  const canalInicial: CanalFaltante = params.canalFaltante ?? "ambos";
  const avisoInicial =
    params.aviso ??
    "Debes verificar tu correo o teléfono para poder publicar o comprar en CardZone.";

  const [canalSeleccionadoMock, setCanalSeleccionadoMock] =
    useState<CanalFaltante | null>(null);
  const canalFaltante: CanalFaltante = canalSeleccionadoMock ?? canalInicial;

  const [digitos, setDigitos] = useState<string[]>(
    Array(LONGITUD_CODIGO).fill(""),
  );
  const [segundosRestantes, setSegundosRestantes] =
    useState<number>(SEGUNDOS_REENVIO);
  const [mensajeEstado, setMensajeEstado] = useState<string | null>(null);
  const [errorCodigo, setErrorCodigo] = useState<string | null>(null);
  const [verificadoOk, setVerificadoOk] = useState(false);

  const inputsRef = useRef<(React.ElementRef<typeof TextInput> | null)[]>([]);

  useEffect(() => {
    if (segundosRestantes <= 0) return;
    const timer = setInterval(() => {
      setSegundosRestantes((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [segundosRestantes]);

  const aplicarCodigoPegado = (textoPegado: string) => {
    const soloNumeros = textoPegado
      .replace(/\D/g, "")
      .slice(0, LONGITUD_CODIGO);
    if (!soloNumeros) return;

    const siguientes = Array(LONGITUD_CODIGO).fill("");
    for (let i = 0; i < soloNumeros.length; i++) {
      siguientes[i] = soloNumeros[i];
    }
    setDigitos(siguientes);
    setErrorCodigo(null);

    const focoIdx = Math.min(soloNumeros.length, LONGITUD_CODIGO - 1);
    inputsRef.current[focoIdx]?.focus();
  };

  const manejarCambioDigito = (valor: string, index: number) => {
    setErrorCodigo(null);
    setMensajeEstado(null);

    const limpios = valor.replace(/\D/g, "");
    if (limpios.length > 1) {
      aplicarCodigoPegado(limpios);
      return;
    }

    const digito = limpios.slice(-1);
    const copia = [...digitos];
    copia[index] = digito;
    setDigitos(copia);

    if (digito && index < LONGITUD_CODIGO - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const manejarKeyPress = (key: string, index: number) => {
    if (key === "Backspace" && !digitos[index] && index > 0) {
      const copia = [...digitos];
      copia[index - 1] = "";
      setDigitos(copia);
      inputsRef.current[index - 1]?.focus();
    }
  };

  const manejarReenviar = () => {
    if (segundosRestantes > 0) return;
    setSegundosRestantes(SEGUNDOS_REENVIO);
    setErrorCodigo(null);
    setMensajeEstado("Se reenvió el código de verificación (simulado).");
  };

  const manejarConfirmarCodigo = () => {
    if (digitos.join("").length < LONGITUD_CODIGO) {
      setErrorCodigo("Ingresa los 6 dígitos del código de verificación.");
      return;
    }
    setErrorCodigo(null);
    setVerificadoOk(true);
    setMensajeEstado("Verificación confirmada en modo visual.");
  };

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        estaAutenticado={estaAutenticado}
        onLogin={() => navigation.navigate("Login")}
        onPerfil={() => navigation.navigate("Perfil")}
        onExplorar={() => navigation.navigate("Explorar")}
        onBuscar={(q) => navigation.navigate("Busqueda", { q })}
      />

      <View style={styles.contenido}>
        <View style={styles.tarjeta}>
          <Text style={styles.titulo} accessibilityRole="header">
            Verificar Cuenta
          </Text>

          <View style={styles.cajaAviso}>
            <Text style={styles.textoAviso}>{avisoInicial}</Text>
          </View>

          <View style={styles.badgeCanal}>
            <Text style={styles.textoCanal}>
              {describirCanal(canalFaltante)}
            </Text>
          </View>

          <View style={styles.filaSelectorMock}>
            {(["correo", "telefono", "ambos"] as CanalFaltante[]).map((c) => {
              const activo = canalFaltante === c;
              return (
                <Pressable
                  key={c}
                  style={[styles.chipMock, activo && styles.chipMockActivo]}
                  onPress={() => setCanalSeleccionadoMock(c)}
                >
                  <Text
                    style={[
                      styles.textoChipMock,
                      activo && styles.textoChipMockActivo,
                    ]}
                  >
                    {c === "correo"
                      ? "Solo correo"
                      : c === "telefono"
                        ? "Solo teléfono"
                        : "Ambos"}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.etiqueta}>Código de 6 dígitos</Text>
          <View style={styles.filaDigitos}>
            {digitos.map((digito, index) => (
              <TextInput
                key={index}
                ref={(el) => {
                  inputsRef.current[index] = el;
                }}
                style={[
                  styles.casillaDigito,
                  digito ? styles.casillaConValor : null,
                ]}
                value={digito}
                onChangeText={(txt) => manejarCambioDigito(txt, index)}
                onKeyPress={({ nativeEvent }) =>
                  manejarKeyPress(nativeEvent.key, index)
                }
                keyboardType="number-pad"
                maxLength={LONGITUD_CODIGO}
                selectTextOnFocus
                textAlign="center"
                accessibilityLabel={`Dígito ${index + 1} de 6`}
              />
            ))}
          </View>

          {errorCodigo ? (
            <Text style={styles.textoError}>{errorCodigo}</Text>
          ) : null}

          {mensajeEstado ? (
            <Text style={styles.textoEstado}>{mensajeEstado}</Text>
          ) : null}

          <View style={styles.filaReenviar}>
            <Pressable
              style={[
                styles.botonReenviar,
                segundosRestantes > 0 && styles.botonReenviarDeshabilitado,
              ]}
              disabled={segundosRestantes > 0}
              onPress={manejarReenviar}
            >
              <Text
                style={[
                  styles.textoReenviar,
                  segundosRestantes > 0 && styles.textoReenviarDeshabilitado,
                ]}
              >
                {segundosRestantes > 0
                  ? `Reenviar en ${segundosRestantes}s`
                  : "Reenviar"}
              </Text>
            </Pressable>
          </View>

          <View style={styles.accionPrincipal}>
            <PrimaryButton
              title={verificadoOk ? "Continuar" : "Verificar código"}
              onPress={
                verificadoOk
                  ? () =>
                      navigation.navigate(
                        params.destinoTrasVerificar ?? "Explorar",
                      )
                  : manejarConfirmarCodigo
              }
            />
          </View>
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
    padding: spacing.lg,
  },
  tarjeta: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
    gap: spacing.md,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h1,
  },
  cajaAviso: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  textoAviso: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
    lineHeight: 18,
  },
  badgeCanal: {
    alignSelf: "flex-start",
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  textoCanal: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.small,
  },
  filaSelectorMock: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  chipMock: {
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
  },
  chipMockActivo: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  textoChipMock: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  textoChipMockActivo: {
    color: colors.text,
    fontFamily: fonts.semibold,
  },
  etiqueta: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.small,
    marginTop: spacing.xs,
  },
  filaDigitos: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.xs,
  },
  casillaDigito: {
    flex: 1,
    height: 48,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h2,
  },
  casillaConValor: {
    borderColor: colors.primary,
  },
  textoError: {
    color: "#F87171",
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  textoEstado: {
    color: "#34D399",
    fontFamily: fonts.semibold,
    fontSize: fontSizes.small,
  },
  filaReenviar: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  botonReenviar: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  botonReenviarDeshabilitado: {
    borderColor: colors.border,
    opacity: 0.65,
  },
  textoReenviar: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.small,
  },
  textoReenviarDeshabilitado: {
    color: colors.textSecondary,
  },
  accionPrincipal: {
    marginTop: spacing.xs,
  },
});
