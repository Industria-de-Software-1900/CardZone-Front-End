import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TopNavBar } from "../../../../components/TopNavBar";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import {
  etiquetaSlot,
  SLOTS_FOTO,
  type SlotFoto,
} from "../../domain/entities/FotoPublicacion";
import { crearArchivoFotoDesdeFile } from "../../infrastructure/camara/archivoFoto";
import { useDependenciasPublicar } from "../DependenciasPublicar";
import { OpcionesFotoSheet } from "../components/OpcionesFotoSheet";
import { PublicarStepper } from "../components/PublicarStepper";
import { SlotFotoCard } from "../components/SlotFotoCard";
import { usePublicarPaso2, type OrigenFoto } from "../hooks/usePublicarPaso2";
import { usePrevenirSoltarFueraWeb } from "../hooks/useSoltarArchivoWeb";

type Props = NativeStackScreenProps<AuthStackParamList, "PublicarPaso2">;

/** Figma 07-Publicar-Paso2: hasta 4 fotos, Frente y Reverso obligatorias. */
export function PublicarPaso2Screen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { estaAutenticado } = useAuthState();
  const { subirFoto, camara } = useDependenciasPublicar();
  const {
    editando,
    fotos,
    esValido,
    puedeTomarFoto,
    avisoCamara,
    capturar,
    subir,
    quitar,
    reintentar,
  } = usePublicarPaso2(subirFoto, camara);

  usePrevenirSoltarFueraWeb();

  // Slot cuya hoja de opciones está abierta (solo móvil).
  const [slotOpciones, setSlotOpciones] = useState<SlotFoto | null>(null);
  // En iOS no se puede abrir el selector mientras el Modal se está cerrando.
  const pendiente = useRef<{ slot: SlotFoto; origen: OrigenFoto } | null>(null);

  const ejecutarPendiente = useCallback(() => {
    const accion = pendiente.current;
    pendiente.current = null;
    if (accion) void capturar(accion.slot, accion.origen);
  }, [capturar]);

  const elegir = useCallback(
    (slot: SlotFoto) => {
      if (puedeTomarFoto) {
        setSlotOpciones(slot);
      } else {
        // Web: abre directamente el selector de archivos.
        void capturar(slot, "galeria");
      }
    },
    [capturar, puedeTomarFoto],
  );

  const elegirOrigen = useCallback(
    (origen: OrigenFoto) => {
      if (slotOpciones === null) return;
      pendiente.current = { slot: slotOpciones, origen };
      setSlotOpciones(null);
      if (Platform.OS !== "ios") ejecutarPendiente();
    },
    [ejecutarPendiente, slotOpciones],
  );

  const soltarArchivo = useCallback(
    (slot: SlotFoto, archivo: File) => {
      void subir(slot, crearArchivoFotoDesdeFile(archivo));
    },
    [subir],
  );

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        estaAutenticado={estaAutenticado}
        onLogin={() => navigation.navigate("Login")}
        onExplorar={() => navigation.navigate("Explorar")}
        onBuscar={(q) => navigation.navigate("Busqueda", { q })}
        onPerfil={() => navigation.navigate("Perfil")}
        onVender={() => {}}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.md },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.columna}>
          <Text style={styles.titulo} accessibilityRole="header">
            {editando ? "Editar publicación" : "Publicar artículo"}
          </Text>

          <PublicarStepper pasoActual={2} />

          <View style={styles.tarjeta}>
            <View style={styles.cabecera}>
              <Text style={styles.subtitulo}>Fotos del artículo</Text>
              <Text style={styles.descripcion}>
                Sube hasta 4 fotos. El frente y el reverso son obligatorios.
              </Text>
            </View>

            <View style={styles.consejo} accessibilityRole="text">
              <Text style={styles.consejoIcono}>💡</Text>
              <Text style={styles.consejoTexto}>
                <Text style={styles.consejoTitulo}>Consejo: </Text>
                usa buena luz y saca el artículo del protector para mostrar su
                estado real.
              </Text>
            </View>

            <View style={styles.rejilla}>
              {SLOTS_FOTO.map((slot) => (
                <View key={slot} style={styles.celda}>
                  <SlotFotoCard
                    slot={slot}
                    foto={fotos[slot]}
                    onElegir={elegir}
                    onSoltarArchivo={soltarArchivo}
                    onQuitar={quitar}
                    onReintentar={reintentar}
                  />
                </View>
              ))}
            </View>

            {avisoCamara ? (
              <Text style={styles.aviso} accessibilityLiveRegion="polite">
                {avisoCamara}
              </Text>
            ) : null}

            <View style={styles.acciones}>
              {!esValido ? (
                <Text style={styles.pista}>
                  Sube el frente y el reverso para continuar.
                </Text>
              ) : null}
              <PrimaryButton
                title="Siguiente"
                disabled={!esValido}
                onPress={() => navigation.navigate("PublicarPaso3")}
              />
              <Pressable
                onPress={() => navigation.goBack()}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.botonSecundario,
                  pressed && styles.presionado,
                ]}
              >
                <Text style={styles.botonSecundarioTexto}>Atrás</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>

      {puedeTomarFoto ? (
        <OpcionesFotoSheet
          visible={slotOpciones !== null}
          titulo={
            slotOpciones !== null ? `Foto: ${etiquetaSlot(slotOpciones)}` : ""
          }
          onElegir={elegirOrigen}
          onCerrar={() => setSlotOpciones(null)}
          onCerrado={ejecutarPendiente}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  columna: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    gap: spacing.xl,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h1,
  },
  tarjeta: {
    width: "100%",
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  cabecera: {
    gap: spacing.xs,
  },
  subtitulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  descripcion: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    lineHeight: 20,
  },
  consejo: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    backgroundColor: "rgba(234, 179, 8, 0.08)",
    borderColor: colors.condition,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  consejoIcono: {
    fontSize: fontSizes.body,
  },
  consejoTexto: {
    flex: 1,
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
    lineHeight: 18,
  },
  consejoTitulo: {
    color: colors.condition,
    fontFamily: fonts.label,
  },
  rejilla: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: spacing.lg,
  },
  celda: {
    width: "47%",
  },
  aviso: {
    color: colors.errorText,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
  acciones: {
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  pista: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
    textAlign: "center",
  },
  botonSecundario: {
    minHeight: MIN_TOUCH,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  botonSecundarioTexto: {
    color: colors.text,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  presionado: {
    opacity: 0.85,
  },
});
