import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TextField } from "../../../../components/TextField";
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
import {
  canalFaltante,
  type CanalFaltante,
  textoCanalFaltante,
} from "../../../cuenta/domain/Cuenta";
import { CampoCodigo } from "../../../cuenta/presentation/components/CampoCodigo";
import { useDependenciasCuenta } from "../../../cuenta/presentation/DependenciasCuenta";
import { useVerificarContacto } from "../../../cuenta/presentation/hooks/useVerificarContacto";

export type { CanalFaltante };

export interface VerificarRouteParams {
  /** Aviso de por qué se llegó aquí (p. ej. al intentar publicar o comprar). */
  aviso?: string;
  /** A dónde ir al terminar; si se omite, vuelve a la pantalla anterior. */
  destinoTrasVerificar?: "Explorar" | "Perfil" | "PublicarPaso1";
}

type Props = NativeStackScreenProps<AuthStackParamList, "Verificar">;

const AVISO_POR_DEFECTO =
  "Verifica tu correo y tu teléfono para poder publicar y comprar en CARDZONE.";

export function VerificarScreen({ navigation, route }: Props) {
  const { estaAutenticado } = useAuthState();
  const params = route.params ?? {};

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        estaAutenticado={estaAutenticado}
        onLogin={() => navigation.navigate("Login")}
        onPerfil={() => navigation.navigate("Perfil")}
        onExplorar={() => navigation.navigate("Explorar")}
        onBuscar={(q) => navigation.navigate("Busqueda", { q })}
      />
      <ScrollView
        contentContainerStyle={styles.contenido}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.tarjeta}>
          <Text style={styles.titulo} accessibilityRole="header">
            Verificar cuenta
          </Text>
          <View style={styles.cajaAviso}>
            <Text style={styles.textoAviso}>
              {params.aviso ?? AVISO_POR_DEFECTO}
            </Text>
          </View>
          {estaAutenticado ? (
            <Verificacion
              onTerminar={() =>
                params.destinoTrasVerificar
                  ? navigation.replace(params.destinoTrasVerificar)
                  : navigation.canGoBack()
                    ? navigation.goBack()
                    : navigation.replace("Explorar")
              }
              onLogin={() => navigation.navigate("Login")}
            />
          ) : (
            <PrimaryButton
              title="Iniciar sesión para verificar"
              onPress={() => navigation.navigate("Login")}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Verificacion({
  onTerminar,
  onLogin,
}: {
  onTerminar: () => void;
  onLogin: () => void;
}) {
  const v = useVerificarContacto(useDependenciasCuenta());
  const [codigo, setCodigo] = useState("");
  const [telefono, setTelefono] = useState("");

  if (v.cargando)
    return (
      <ActivityIndicator
        color={colors.primary}
        accessibilityLabel="Cargando verificación"
      />
    );

  if (!v.estado)
    return (
      <View style={styles.bloque}>
        <Text style={styles.textoError}>{v.errorCarga}</Text>
        <PrimaryButton
          title={v.sesionExpirada ? "Iniciar sesión" : "Reintentar"}
          onPress={v.sesionExpirada ? onLogin : v.recargar}
        />
      </View>
    );

  const faltante = canalFaltante(v.estado);
  if (!faltante || v.completo)
    return (
      <View style={styles.bloque}>
        <Text style={styles.textoExito} accessibilityRole="alert">
          ✓ Correo y teléfono verificados. Ya puedes publicar y comprar.
        </Text>
        <PrimaryButton title="Continuar" onPress={onTerminar} />
      </View>
    );

  const esCorreo = v.canal === "correo";
  const confirmar = async () => {
    if (await v.confirmar(codigo)) setCodigo("");
  };

  return (
    <View style={styles.bloque}>
      <View style={styles.badgeCanal}>
        <Text style={styles.textoCanal}>{textoCanalFaltante(faltante)}</Text>
      </View>

      <Text style={styles.subtitulo}>
        {esCorreo ? "Correo electrónico" : "Teléfono"}
      </Text>

      {v.pideTelefono ? (
        <>
          <TextField
            label="Número de teléfono"
            placeholder="Ej: 9999-9999"
            keyboardType="phone-pad"
            value={telefono}
            onChangeText={setTelefono}
          />
          {v.avisoEnvio ? (
            <Text style={styles.textoError}>{v.avisoEnvio}</Text>
          ) : null}
          <PrimaryButton
            title="Enviar código por SMS"
            onPress={() => void v.reenviar(telefono)}
            loading={v.enviando}
            disabled={!telefono.trim() || v.segundosReenvio > 0}
          />
        </>
      ) : (
        <>
          <Text style={styles.textoAyuda}>
            {v.codigoEnviado
              ? `Enviamos un código de 6 dígitos a ${v.destino ?? (esCorreo ? v.estado.correo : v.estado.telefono)}.`
              : `Ingresa el código de 6 dígitos que enviamos ${esCorreo ? "a tu correo" : "por SMS"}.`}
          </Text>
          {v.avisoEnvio ? (
            <Text style={styles.textoError}>{v.avisoEnvio}</Text>
          ) : null}

          <CampoCodigo
            valor={codigo}
            onCambiar={(c) => {
              setCodigo(c);
              v.limpiarError();
            }}
            error={v.errorCodigo !== null}
            deshabilitado={v.confirmando}
          />
          {v.errorCodigo ? (
            <Text style={styles.textoError} accessibilityRole="alert">
              {v.errorCodigo}
            </Text>
          ) : null}

          <Pressable
            style={[
              styles.botonReenviar,
              v.segundosReenvio > 0 && styles.reenviarInactivo,
            ]}
            disabled={v.segundosReenvio > 0 || v.enviando}
            onPress={() => void v.reenviar()}
            accessibilityRole="button"
            accessibilityState={{ disabled: v.segundosReenvio > 0 }}
          >
            <Text
              style={[
                styles.textoReenviar,
                v.segundosReenvio > 0 && styles.textoReenviarInactivo,
              ]}
            >
              {v.segundosReenvio > 0
                ? `Reenviar en ${v.segundosReenvio}s`
                : v.enviando
                  ? "Enviando…"
                  : "Reenviar código"}
            </Text>
          </Pressable>

          <PrimaryButton
            title="Verificar código"
            onPress={() => void confirmar()}
            loading={v.confirmando}
            disabled={codigo.length < 6}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenido: {
    flexGrow: 1,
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
  bloque: { gap: spacing.md },
  titulo: { color: colors.text, fontFamily: fonts.h1, fontSize: fontSizes.h1 },
  subtitulo: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.body,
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
  textoAyuda: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
  },
  textoError: {
    color: colors.error,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  textoExito: {
    color: colors.success,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.body,
  },
  botonReenviar: {
    alignSelf: "flex-end",
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  reenviarInactivo: { borderColor: colors.border, opacity: 0.65 },
  textoReenviar: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.small,
  },
  textoReenviarInactivo: { color: colors.textSecondary },
});
