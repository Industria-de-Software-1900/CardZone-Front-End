import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  spacing,
} from "../../../../theme/tokens";
import { ConfirmarModal } from "../../../../components/ConfirmarModal";
import {
  puedeEscribir,
  textoBloqueo,
} from "../../domain/services/riesgoYBloqueo";
import { AvisoBloqueo } from "../components/AvisoBloqueo";
import { useBloqueoConversacion } from "../hooks/useBloqueoConversacion";
import { AnuncioFijo } from "../components/AnuncioFijo";
import { BannerConexion } from "../components/BannerConexion";
import { BurbujaMensaje } from "../components/BurbujaMensaje";
import { CampoMensaje } from "../components/CampoMensaje";
import { useDependenciasMensajes } from "../DependenciasMensajes";
import { useChat } from "../hooks/useChat";
import { itemsDelChat } from "../../domain/services/conversacion";
import { EventoOferta } from "../components/EventoOferta";
import { OfertaEnChat } from "../../../ofertas/presentation/components/OfertaEnChat";
import { useDependenciasOfertas } from "../../../ofertas/presentation/DependenciasOfertas";
import { useOfertasChat } from "../../../ofertas/presentation/hooks/useOfertasChat";

type Props = NativeStackScreenProps<AuthStackParamList, "Chat">;

/** Chat con el anuncio fijo arriba, mensajes en vivo, envío de fotos y ofertas (HU-07.2). */
export function ChatScreen({ navigation, route }: Props) {
  const { conversacionId } = route.params;
  const dependencias = useDependenciasMensajes();
  const casosOfertas = useDependenciasOfertas();
  const miId = useAuthState().usuario?.id ?? null;
  const vm = useChat(conversacionId, dependencias);
  const { conexion } = dependencias;
  const bloqueo = useBloqueoConversacion(
    dependencias,
    vm.conversacion?.interlocutor.id ?? "",
    vm.conversacion?.bloqueo ?? "ninguno",
  );
  const [confirmandoBloqueo, setConfirmandoBloqueo] = useState(false);
  useEffect(() => {
    if (bloqueo.sesionExpirada) navigation.replace("Login");
  }, [bloqueo.sesionExpirada, navigation]);
  // Cada cambio de una oferta llega como un mensaje de sistema con `ofertaId`.
  const suscribirOfertas = useCallback(
    (alCambiar: () => void) =>
      conexion.alRecibir((m) => {
        if (m.conversacionId === conversacionId && m.ofertaId) alCambiar();
      }),
    [conexion, conversacionId],
  );
  const ofertas = useOfertasChat(
    conversacionId,
    casosOfertas,
    miId,
    suscribirOfertas,
  );
  const items = useMemo(
    () => itemsDelChat(vm.mensajes, new Set(ofertas.ofertas.keys())),
    [vm.mensajes, ofertas.ofertas],
  );
  const scroll = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    scroll.current?.scrollToEnd({ animated: true });
  }, [items.length]);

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
          <View style={styles.cabecera}>
            <Pressable
              onPress={volver}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Volver a mensajes"
              style={styles.volver}
            >
              <Text style={styles.volverTexto}>‹ Mensajes</Text>
            </Pressable>
            {vm.conversacion && bloqueo.bloqueo === "ninguno" ? (
              <Pressable
                onPress={() => setConfirmandoBloqueo(true)}
                accessibilityRole="button"
                accessibilityLabel={`Bloquear a ${vm.conversacion.interlocutor.nombre}`}
                style={styles.volver}
              >
                <Text style={styles.bloquearTexto}>Bloquear</Text>
              </Pressable>
            ) : null}
          </View>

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
                {items.length === 0 ? (
                  <Text style={styles.vacio}>
                    Escriba el primer mensaje a{" "}
                    {vm.conversacion.interlocutor.nombre}.
                  </Text>
                ) : (
                  items.map((item) => {
                    if (item.tipo === "mensaje") {
                      return (
                        <BurbujaMensaje
                          key={item.mensaje.id}
                          mensaje={item.mensaje}
                          nombreInterlocutor={
                            vm.conversacion!.interlocutor.nombre
                          }
                        />
                      );
                    }
                    if (item.tipo === "evento") {
                      return (
                        <EventoOferta
                          key={item.mensaje.id}
                          mensaje={item.mensaje}
                        />
                      );
                    }
                    const oferta = ofertas.ofertas.get(item.ofertaId);
                    return oferta ? (
                      <OfertaEnChat
                        key={`oferta-${oferta.id}`}
                        oferta={oferta}
                        miId={miId}
                        nombreInterlocutor={
                          vm.conversacion!.interlocutor.nombre
                        }
                        ahora={new Date()}
                        procesando={ofertas.enProceso.has(oferta.id)}
                        onResponder={ofertas.responder}
                        onIrAlPago={(o) =>
                          o.pedidoId
                            ? navigation.navigate("SeguimientoPedido", {
                                id: o.pedidoId,
                              })
                            : navigation.navigate("Checkout", {
                                publicacionId: o.publicacionId,
                                ofertaId: o.id,
                              })
                        }
                      />
                    ) : null;
                  })
                )}
              </ScrollView>

              {ofertas.errorCarga ? (
                <Pressable
                  onPress={() => void ofertas.recargar()}
                  accessibilityRole="button"
                  accessibilityLabel="No se pudieron cargar las ofertas. Reintentar"
                  style={styles.volver}
                >
                  <Text style={styles.volverTexto}>
                    No se pudieron cargar las ofertas · Reintentar
                  </Text>
                </Pressable>
              ) : null}
              <BannerConexion estado={vm.estadoConexion} />
              <ErrorMessage
                message={
                  bloqueo.error ?? vm.errorEnvio ?? ofertas.error ?? undefined
                }
              />
              {textoBloqueo(
                bloqueo.bloqueo,
                vm.conversacion.interlocutor.nombre,
              ) ? (
                <AvisoBloqueo
                  texto={
                    textoBloqueo(
                      bloqueo.bloqueo,
                      vm.conversacion.interlocutor.nombre,
                    ) ?? ""
                  }
                  procesando={bloqueo.procesando}
                  onDesbloquear={
                    bloqueo.bloqueo === "yo"
                      ? () => void bloqueo.desbloquear()
                      : undefined
                  }
                />
              ) : null}
              <CampoMensaje
                deshabilitado={
                  vm.enviando ||
                  vm.estadoConexion !== "conectada" ||
                  !puedeEscribir(bloqueo.bloqueo)
                }
                puedeTomarFoto={vm.puedeTomarFoto}
                onEnviar={vm.enviar}
                onFoto={vm.adjuntarFoto}
              />
            </>
          )}
        </View>
      </KeyboardAvoidingView>
      <ConfirmarModal
        visible={confirmandoBloqueo}
        titulo="¿Bloquear a este usuario?"
        mensaje="No podrán enviarse mensajes mientras dure el bloqueo. Puede desbloquearlo cuando quiera."
        textoConfirmar="Bloquear"
        onCancelar={() => setConfirmandoBloqueo(false)}
        onConfirmar={() => {
          setConfirmandoBloqueo(false);
          void bloqueo.bloquear();
        }}
      />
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
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bloquearTexto: {
    color: colors.error,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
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
