import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { Esqueleto } from "../../../../components/Esqueleto";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  spacing,
} from "../../../../theme/tokens";
import { AnuncioFijo } from "../components/AnuncioFijo";
import { BannerConexion } from "../components/BannerConexion";
import { BurbujaMensaje } from "../components/BurbujaMensaje";
import { CampoMensaje } from "../components/CampoMensaje";
import { useDependenciasMensajes } from "../DependenciasMensajes";
import { useChat } from "../hooks/useChat";

type Props = NativeStackScreenProps<AuthStackParamList, "Chat">;

/** Chat con el anuncio fijo arriba, mensajes en vivo y envío de fotos. */
export function ChatScreen({ navigation, route }: Props) {
  const dependencias = useDependenciasMensajes();
  const vm = useChat(route.params.conversacionId, dependencias);
  const scroll = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    scroll.current?.scrollToEnd({ animated: true });
  }, [vm.mensajes.length]);

  const volver = () =>
    navigation.canGoBack()
      ? navigation.goBack()
      : navigation.navigate("Conversaciones");

  return (
    <MarcoPrincipal>
      <KeyboardAvoidingView
        style={styles.pantalla}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.columna}>
          <Pressable
            onPress={volver}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Volver a mensajes"
            style={styles.volver}
          >
            <Text style={styles.volverTexto}>‹ Mensajes</Text>
          </Pressable>

          {vm.cargando ? (
            <Esqueleto alto={76} />
          ) : vm.fallo || !vm.conversacion ? (
            <EstadoVacio
              icono="⚠️"
              titulo="No se pudo abrir la conversación"
              mensaje="Revise su conexión e intente de nuevo."
              accion={{ texto: "Reintentar", onPress: vm.recargar }}
            />
          ) : (
            <>
              <AnuncioFijo
                anuncio={vm.conversacion.anuncio}
                onAbrir={() =>
                  navigation.navigate("DetallePublicacion", {
                    id: vm.conversacion!.anuncio.id,
                  })
                }
              />

              <ScrollView
                ref={scroll}
                style={styles.mensajes}
                contentContainerStyle={styles.mensajesContenido}
                showsVerticalScrollIndicator={false}
              >
                {vm.mensajes.length === 0 ? (
                  <Text style={styles.vacio}>
                    Escriba el primer mensaje a{" "}
                    {vm.conversacion.interlocutor.nombre}.
                  </Text>
                ) : (
                  vm.mensajes.map((m) => (
                    <BurbujaMensaje key={m.id} mensaje={m} />
                  ))
                )}
              </ScrollView>

              <BannerConexion estado={vm.estadoConexion} />
              <ErrorMessage message={vm.errorEnvio ?? undefined} />
              <CampoMensaje
                deshabilitado={vm.enviando || vm.estadoConexion !== "conectada"}
                puedeTomarFoto={vm.puedeTomarFoto}
                onEnviar={vm.enviar}
                onFoto={vm.adjuntarFoto}
              />
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </MarcoPrincipal>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1 },
  columna: {
    flex: 1,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  volver: { minHeight: MIN_TOUCH, justifyContent: "center" },
  volverTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  mensajes: { flex: 1 },
  mensajesContenido: { gap: spacing.sm, paddingVertical: spacing.sm },
  vacio: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    textAlign: "center",
    paddingVertical: spacing.xxl,
  },
});
