import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TopNavBar } from "../../../../components/TopNavBar";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";
import { useAuthState } from "../../../../core/auth/AuthStateContext";

type Props = NativeStackScreenProps<AuthStackParamList, "Explorar">;

interface ArticuloCatalogo {
  id: string;
  titulo: string;
  precio: string;
  categoria: "videojuegos" | "cartas";
  colorFondo: string;
  etiquetaVisual: string;
}

const ITEMS_CATALOGO: ArticuloCatalogo[] = [
  {
    id: "1",
    titulo: "Super Mario 3 NES",
    precio: "L. 200.00",
    categoria: "videojuegos",
    colorFondo: "#C2410C",
    etiquetaVisual: "SUPER MARIO 3",
  },
  {
    id: "2",
    titulo: "Spiderman",
    precio: "L. 500.00",
    categoria: "videojuegos",
    colorFondo: "#B91C1C",
    etiquetaVisual: "SPIDERMAN PS4",
  },
  {
    id: "3",
    titulo: "Silent Hill 2",
    precio: "L. 800.00",
    categoria: "videojuegos",
    colorFondo: "#374151",
    etiquetaVisual: "SILENT HILL 2",
  },
  {
    id: "4",
    titulo: "Vice City",
    precio: "L. 900.00",
    categoria: "videojuegos",
    colorFondo: "#4C1D95",
    etiquetaVisual: "GTA VICE CITY",
  },
  {
    id: "5",
    titulo: "God Of War",
    precio: "L. 700.00",
    categoria: "videojuegos",
    colorFondo: "#831843",
    etiquetaVisual: "GOD OF WAR PS2",
  },
  {
    id: "6",
    titulo: "Super Mario NES",
    precio: "L. 200.00",
    categoria: "videojuegos",
    colorFondo: "#B45309",
    etiquetaVisual: "SUPER MARIO BROS",
  },
  {
    id: "7",
    titulo: "Super Mario Deluxe",
    precio: "L. 650.00",
    categoria: "videojuegos",
    colorFondo: "#DC2626",
    etiquetaVisual: "MARIO DELUXE",
  },
  {
    id: "8",
    titulo: "NFS Most Wanted",
    precio: "L. 300.00",
    categoria: "videojuegos",
    colorFondo: "#1F2937",
    etiquetaVisual: "NFS MOST WANTED",
  },
  {
    id: "9",
    titulo: "Operation",
    precio: "L. 100.00",
    categoria: "videojuegos",
    colorFondo: "#047857",
    etiquetaVisual: "OPERATION",
  },
  {
    id: "10",
    titulo: "Spiderman Color",
    precio: "L. 500.00",
    categoria: "videojuegos",
    colorFondo: "#1E3A8A",
    etiquetaVisual: "SPIDERMAN GBC",
  },
];

/**
 * Pantalla Explorar según mockup Figma (media_1795488953420_5c5fdc08.jpg).
 * Muestra pestañas de Videojuegos y Cartas(TCG), cuadrícula de productos con precios en Orbitron,
 * y modal de Mi Perfil con opción de Cerrar sesión.
 */
export function ExplorarScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { estaAutenticado, usuario, cerrarSesion } = useAuthState();
  const [categoriaActiva, setCategoriaActiva] = useState<
    "videojuegos" | "cartas"
  >("videojuegos");
  const [modalPerfilVisible, setModalPerfilVisible] = useState(false);
  const [cerrandoSesion, setCerrandoSesion] = useState(false);

  const articulosFiltrados = ITEMS_CATALOGO.filter(
    (item) => item.categoria === categoriaActiva,
  );

  const manejarCerrarSesion = async () => {
    setCerrandoSesion(true);
    try {
      await cerrarSesion();
      setModalPerfilVisible(false);
      navigation.replace("Login");
    } finally {
      setCerrandoSesion(false);
    }
  };

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        estaAutenticado={estaAutenticado}
        onLogin={() => navigation.navigate("Login")}
        onExplorar={() => {}}
        onBuscar={(q) => navigation.navigate("Busqueda", { q })}
        onPerfil={() => setModalPerfilVisible(true)}
        onVender={() => navigation.navigate("PublicarPaso1")}
      />

      <View style={styles.contenedor}>
        {/* Pestañas estilo píldora: Videojuegos | Cartas(TCG) */}
        <View style={styles.pestanasFila}>
          <Pressable
            style={[
              styles.pestanaBoton,
              categoriaActiva === "videojuegos" && styles.pestanaActiva,
            ]}
            onPress={() => setCategoriaActiva("videojuegos")}
          >
            <Text
              style={[
                styles.pestanaTexto,
                categoriaActiva === "videojuegos" && styles.pestanaTextoActiva,
              ]}
            >
              Videojuegos
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.pestanaBoton,
              categoriaActiva === "cartas" && styles.pestanaActiva,
            ]}
            onPress={() => setCategoriaActiva("cartas")}
          >
            <Text
              style={[
                styles.pestanaTexto,
                categoriaActiva === "cartas" && styles.pestanaTextoActiva,
              ]}
            >
              Cartas(TCG)
            </Text>
          </Pressable>
        </View>

        {/* Cuadrícula de 2 columnas de artículos */}
        <FlatList
          data={articulosFiltrados}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.filaColumnas}
          contentContainerStyle={[
            styles.listaContenido,
            { paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.md },
          ]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.tarjetaArticulo}>
              <View
                style={[
                  styles.portadaPlaceholder,
                  { backgroundColor: item.colorFondo },
                ]}
              >
                <Text style={styles.portadaTexto}>{item.etiquetaVisual}</Text>
              </View>
              <Text style={styles.articuloTitulo} numberOfLines={1}>
                {item.titulo}
              </Text>
              <Text style={styles.articuloPrecio}>{item.precio}</Text>
            </View>
          )}
        />
      </View>

      {/* Modal / Sheet de Mi Perfil para ver datos y Cerrar Sesión */}
      <Modal
        visible={modalPerfilVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalPerfilVisible(false)}
      >
        <Pressable
          style={styles.modalFondo}
          onPress={() => setModalPerfilVisible(false)}
        >
          <Pressable
            style={styles.modalContenido}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={styles.modalTitulo}>Mi Perfil</Text>

            <View style={styles.usuarioInfo}>
              <Text style={styles.infoEtiqueta}>Usuario:</Text>
              <Text style={styles.infoValor}>
                {usuario?.nombreUsuario || "Usuario"}
              </Text>

              {usuario?.correo ? (
                <>
                  <Text style={styles.infoEtiqueta}>Correo:</Text>
                  <Text style={styles.infoValor}>{usuario.correo}</Text>
                </>
              ) : null}

              {usuario?.roles && usuario.roles.length > 0 ? (
                <>
                  <Text style={styles.infoEtiqueta}>Roles:</Text>
                  <View style={styles.rolesFila}>
                    {usuario.roles.map((rol) => (
                      <View key={rol} style={styles.rolBadge}>
                        <Text style={styles.rolTexto}>{rol}</Text>
                      </View>
                    ))}
                  </View>
                </>
              ) : null}
            </View>

            <View style={styles.modalAcciones}>
              <Pressable
                onPress={() => {
                  setModalPerfilVisible(false);
                  navigation.navigate("Perfil");
                }}
                style={styles.botonVerPerfil}
              >
                <Text style={styles.botonVerPerfilTexto}>
                  Ver detalle de perfil
                </Text>
              </Pressable>
              <PrimaryButton
                title="Cerrar sesión"
                loadingLabel="Cerrando sesión"
                loading={cerrandoSesion}
                onPress={manejarCerrarSesion}
              />
              <Pressable
                onPress={() => setModalPerfilVisible(false)}
                style={styles.botonCerrarModal}
              >
                <Text style={styles.botonCerrarModalTexto}>Cancelar</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  contenedor: { flex: 1, maxWidth: 600, width: "100%", alignSelf: "center" },
  pestanasFila: {
    flexDirection: "row",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  pestanaBoton: {
    flex: 1,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
  pestanaActiva: {
    backgroundColor: colors.primary,
  },
  pestanaTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.bodySmall,
  },
  pestanaTextoActiva: {
    color: colors.onPrimary,
  },
  listaContenido: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  filaColumnas: {
    justifyContent: "space-between",
    marginBottom: spacing.lg,
  },
  tarjetaArticulo: {
    width: "48%",
  },
  portadaPlaceholder: {
    width: "100%",
    aspectRatio: 0.72,
    borderRadius: radius.sm,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  portadaTexto: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: fontSizes.small,
    textAlign: "center",
    letterSpacing: 0.5,
  },
  articuloTitulo: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
    marginTop: spacing.xs,
  },
  articuloPrecio: {
    color: colors.primary,
    fontFamily: fonts.price,
    fontSize: fontSizes.price,
    marginTop: 2,
  },
  modalFondo: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.lg,
  },
  modalContenido: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
  },
  modalTitulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
    marginBottom: spacing.lg,
  },
  usuarioInfo: {
    marginBottom: spacing.xl,
    gap: spacing.xs,
  },
  infoEtiqueta: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.small,
    marginTop: spacing.xs,
  },
  infoValor: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: fontSizes.body,
  },
  rolesFila: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  rolBadge: {
    backgroundColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  rolTexto: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.small,
  },
  modalAcciones: {
    gap: spacing.sm,
  },
  botonVerPerfil: {
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xs,
  },
  botonVerPerfilTexto: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.body,
  },
  botonCerrarModal: {
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  botonCerrarModalTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.body,
  },
});
