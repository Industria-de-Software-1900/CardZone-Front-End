import React, { useRef, useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  colors,
  fonts,
  fontSizes,
  MIN_TOUCH,
  radius,
  sizes,
  spacing,
} from "../../../../theme/tokens";

interface Foto {
  id: string;
  url: string;
  esReverso?: boolean;
}

const ES_WEB = Platform.OS === "web";
const NIVELES_ZOOM = [1, 2, 3] as const;

const indiceDesdeScroll = (
  e: NativeSyntheticEvent<NativeScrollEvent>,
  ancho: number,
) => (ancho > 0 ? Math.round(e.nativeEvent.contentOffset.x / ancho) : 0);

/** Galería deslizable; al tocar una foto se abre el visor con zoom. */
export function GaleriaFotos({
  fotos,
  titulo,
}: {
  fotos: Foto[];
  titulo: string;
}) {
  const [ancho, setAncho] = useState(0);
  const [indice, setIndice] = useState(0);
  const [visor, setVisor] = useState<number | null>(null);
  const lista = useRef<FlatList<Foto>>(null);

  const irA = (i: number) => {
    const destino = Math.max(0, Math.min(fotos.length - 1, i));
    lista.current?.scrollToOffset({ offset: destino * ancho, animated: true });
    setIndice(destino);
  };

  if (fotos.length === 0) {
    return (
      <View style={[styles.marco, styles.sinFotos]}>
        <Text style={styles.sinFotosTexto}>Sin fotos</Text>
      </View>
    );
  }

  return (
    <View
      style={styles.marco}
      onLayout={(e) => setAncho(e.nativeEvent.layout.width)}
    >
      {ancho > 0 ? (
        <FlatList
          ref={lista}
          data={fotos}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(f) => f.id}
          onMomentumScrollEnd={(e) => setIndice(indiceDesdeScroll(e, ancho))}
          onScroll={
            ES_WEB ? (e) => setIndice(indiceDesdeScroll(e, ancho)) : undefined
          }
          scrollEventThrottle={64}
          getItemLayout={(_, i) => ({
            length: ancho,
            offset: ancho * i,
            index: i,
          })}
          renderItem={({ item, index }) => (
            <Pressable
              onPress={() => setVisor(index)}
              accessibilityRole="imagebutton"
              accessibilityLabel={`${item.esReverso ? "Reverso" : "Foto"} ${index + 1} de ${fotos.length} de ${titulo}. Toque para ampliar`}
            >
              <Image
                source={{ uri: item.url }}
                style={{ width: ancho, aspectRatio: 1 }}
                resizeMode="contain"
              />
              {item.esReverso ? (
                <Text style={styles.reverso}>Reverso</Text>
              ) : null}
            </Pressable>
          )}
        />
      ) : null}

      {ES_WEB && fotos.length > 1 ? (
        <>
          <Flecha
            lado="izq"
            deshabilitada={indice === 0}
            onPress={() => irA(indice - 1)}
          />
          <Flecha
            lado="der"
            deshabilitada={indice === fotos.length - 1}
            onPress={() => irA(indice + 1)}
          />
        </>
      ) : null}

      {fotos.length > 1 ? (
        <View
          style={styles.puntos}
          accessibilityLabel={`Foto ${indice + 1} de ${fotos.length}`}
        >
          {fotos.map((f, i) => (
            <View
              key={f.id}
              style={[styles.punto, i === indice && styles.puntoActivo]}
            />
          ))}
        </View>
      ) : null}

      <VisorZoom
        fotos={fotos}
        inicial={visor}
        onCerrar={() => setVisor(null)}
      />
    </View>
  );
}

function Flecha({
  lado,
  deshabilitada,
  onPress,
}: {
  lado: "izq" | "der";
  deshabilitada: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitada}
      accessibilityRole="button"
      accessibilityLabel={lado === "izq" ? "Foto anterior" : "Foto siguiente"}
      style={[
        styles.flecha,
        lado === "izq" ? { left: spacing.sm } : { right: spacing.sm },
        deshabilitada && { opacity: 0.3 },
      ]}
    >
      <Text style={styles.flechaTexto}>{lado === "izq" ? "‹" : "›"}</Text>
    </Pressable>
  );
}

/** Visor a pantalla completa: deslizar entre fotos, tocar o ± para ampliar y desplazarse. */
function VisorZoom({
  fotos,
  inicial,
  onCerrar,
}: {
  fotos: Foto[];
  inicial: number | null;
  onCerrar: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [zoom, setZoom] = useState<number>(1);
  const [actual, setActual] = useState(0);

  const cerrar = () => {
    setZoom(1);
    onCerrar();
  };
  const cambiarZoom = (delta: number) => {
    const i = NIVELES_ZOOM.indexOf(zoom as (typeof NIVELES_ZOOM)[number]);
    setZoom(
      NIVELES_ZOOM[Math.max(0, Math.min(NIVELES_ZOOM.length - 1, i + delta))]!,
    );
  };

  return (
    <Modal
      visible={inicial !== null}
      animationType="fade"
      onRequestClose={cerrar}
      onShow={() => setActual(inicial ?? 0)}
      supportedOrientations={["portrait", "landscape"]}
    >
      <View style={styles.visor}>
        <FlatList
          data={fotos}
          horizontal
          pagingEnabled
          scrollEnabled={zoom === 1}
          initialScrollIndex={inicial ?? 0}
          getItemLayout={(_, i) => ({
            length: width,
            offset: width * i,
            index: i,
          })}
          keyExtractor={(f) => f.id}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => setActual(indiceDesdeScroll(e, width))}
          renderItem={({ item }) => (
            <ScrollView
              style={{ width, height }}
              contentContainerStyle={styles.centrado}
              maximumZoomScale={4}
              minimumZoomScale={1}
              bouncesZoom
            >
              <ScrollView
                horizontal
                contentContainerStyle={styles.centrado}
                scrollEnabled={zoom > 1}
              >
                <Pressable
                  onPress={() => setZoom((z) => (z === 1 ? 2 : 1))}
                  accessibilityLabel={
                    zoom === 1 ? "Ampliar foto" : "Reducir foto"
                  }
                >
                  <Image
                    source={{ uri: item.url }}
                    style={{ width: width * zoom, height: height * zoom }}
                    resizeMode="contain"
                  />
                </Pressable>
              </ScrollView>
            </ScrollView>
          )}
        />

        <View style={[styles.barraVisor, { top: insets.top + spacing.sm }]}>
          <Text style={styles.contador}>
            {actual + 1} / {fotos.length}
          </Text>
          <View style={styles.controles}>
            <BotonVisor
              texto="−"
              etiqueta="Reducir"
              onPress={() => cambiarZoom(-1)}
            />
            <BotonVisor
              texto="+"
              etiqueta="Ampliar"
              onPress={() => cambiarZoom(1)}
            />
            <BotonVisor texto="✕" etiqueta="Cerrar visor" onPress={cerrar} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

function BotonVisor({
  texto,
  etiqueta,
  onPress,
}: {
  texto: string;
  etiqueta: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      style={styles.botonVisor}
    >
      <Text style={styles.botonVisorTexto}>{texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  marco: {
    width: "100%",
    borderRadius: radius.md,
    overflow: "hidden",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sinFotos: { aspectRatio: 1, alignItems: "center", justifyContent: "center" },
  sinFotosTexto: { color: colors.placeholder, fontFamily: fonts.body },
  puntos: {
    position: "absolute",
    bottom: spacing.sm,
    alignSelf: "center",
    flexDirection: "row",
    gap: spacing.xs,
  },
  punto: {
    width: sizes.punto,
    height: sizes.punto,
    borderRadius: radius.pill,
    backgroundColor: colors.indicador,
  },
  reverso: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.sm,
    overflow: "hidden",
    color: colors.text,
    backgroundColor: colors.overlay,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  puntoActivo: { backgroundColor: colors.primary },
  flecha: {
    position: "absolute",
    top: "45%",
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: radius.pill,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
  },
  flechaTexto: { color: colors.text, fontSize: fontSizes.icon },
  visor: { flex: 1, backgroundColor: colors.visorFondo },
  centrado: { flexGrow: 1, alignItems: "center", justifyContent: "center" },
  barraVisor: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  contador: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  controles: { flexDirection: "row", gap: spacing.sm },
  botonVisor: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: radius.pill,
    backgroundColor: colors.overlayTenue,
    alignItems: "center",
    justifyContent: "center",
  },
  botonVisorTexto: { color: colors.text, fontSize: fontSizes.iconSmall },
});
