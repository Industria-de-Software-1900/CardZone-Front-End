import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useMemo, useState } from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { EstrellasRating } from "../../../../components/EstrellasRating";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TopNavBar } from "../../../../components/TopNavBar";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import { esVerificador } from "../../../../core/verificacion/estadoVerificacion";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";
import {
  CIUDADES_DISPONIBLES,
  DatosPerfilCompleto,
  PERFIL_MOCK_INICIAL,
} from "../../domain/entities/PerfilUsuario";

type Props = NativeStackScreenProps<AuthStackParamList, "Perfil">;

interface PerfilScreenProps extends Props {
  datosPerfil?: DatosPerfilCompleto;
  onGuardarPerfil?: (actualizado: DatosPerfilCompleto) => void;
  onPressPublicacion?: (publicacionId: string) => void;
  onPressObtenerPremium?: () => void;
}

function obtenerIniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "CZ";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
}

function formatearLempiras(monto: number): string {
  return `L. ${monto.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function PerfilScreen({
  navigation,
  datosPerfil = PERFIL_MOCK_INICIAL,
  onGuardarPerfil,
  onPressPublicacion,
  onPressObtenerPremium,
}: PerfilScreenProps) {
  const { usuario, estaAutenticado, cerrarSesion } = useAuthState();

  const nombreBase =
    usuario?.nombreUsuario?.trim() || datosPerfil.nombreCompleto;

  const [perfil, setPerfil] = useState<DatosPerfilCompleto>(() => ({
    ...datosPerfil,
    nombreCompleto: nombreBase,
    iniciales: obtenerIniciales(nombreBase),
  }));

  const [editando, setEditando] = useState(false);
  const [nombreBorrador, setNombreBorrador] = useState(perfil.nombreCompleto);
  const [ciudadBorrador, setCiudadBorrador] = useState(perfil.ciudad);
  const [descripcionBorrador, setDescripcionBorrador] = useState(
    perfil.descripcion,
  );
  const [avatarBorrador, setAvatarBorrador] = useState<string | undefined>(
    perfil.avatarUrl,
  );
  const [avisoFoto, setAvisoFoto] = useState<string | null>(null);

  const manejarCerrarSesion = async () => {
    await cerrarSesion();
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  };

  const inicialesMostradas = useMemo(
    () =>
      editando
        ? obtenerIniciales(nombreBorrador)
        : perfil.iniciales || obtenerIniciales(perfil.nombreCompleto),
    [editando, nombreBorrador, perfil.iniciales, perfil.nombreCompleto],
  );

  const abrirEdicion = () => {
    setNombreBorrador(perfil.nombreCompleto);
    setCiudadBorrador(perfil.ciudad);
    setDescripcionBorrador(perfil.descripcion);
    setAvatarBorrador(perfil.avatarUrl);
    setAvisoFoto(null);
    setEditando(true);
  };

  const seleccionarFoto = (origen: "camara" | "galeria") => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      if (origen === "camara") {
        input.setAttribute("capture", "environment");
      }
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            setAvatarBorrador(reader.result);
            setAvisoFoto(null);
          }
        };
        reader.readAsDataURL(file);
      };
      input.click();
      return;
    }

    setAvisoFoto(
      origen === "camara"
        ? "Cámara lista para conectar con expo-image-picker en el build nativo."
        : "Galería lista para conectar con expo-image-picker en el build nativo.",
    );
  };

  const guardarCambios = () => {
    const nombreLimpio = nombreBorrador.trim() || perfil.nombreCompleto;
    const ciudadLimpia = ciudadBorrador.trim() || perfil.ciudad;
    const actualizado: DatosPerfilCompleto = {
      ...perfil,
      nombreCompleto: nombreLimpio,
      iniciales: obtenerIniciales(nombreLimpio),
      ciudad: ciudadLimpia,
      descripcion: descripcionBorrador.trim(),
      avatarUrl: avatarBorrador?.trim() || undefined,
    };
    setPerfil(actualizado);
    setEditando(false);
    setAvisoFoto(null);
    onGuardarPerfil?.(actualizado);
  };

  const fotoActiva = editando ? avatarBorrador : perfil.avatarUrl;

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        estaAutenticado={estaAutenticado}
        onLogin={() => navigation.navigate("Login")}
        onPerfil={() => {}}
        onExplorar={() => navigation.navigate("Explorar")}
        onBuscar={(q) => navigation.navigate("Busqueda", { q })}
        onVender={() => navigation.navigate("PublicarPaso1")}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.contenedor}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabecera: Mi Perfil + Nombre/Ciudad + Avatar o Genérico + Reputación */}
        <View style={styles.cabecera}>
          <View style={styles.bloqueTitulo}>
            <Text style={styles.titulo} accessibilityRole="header">
              Mi Perfil
            </Text>
            <Text style={styles.subtituloNombre} numberOfLines={1}>
              {editando ? nombreBorrador || "Tu nombre" : perfil.nombreCompleto}
            </Text>
            <Text style={styles.metaSubtitulo} numberOfLines={1}>
              {editando ? ciudadBorrador : perfil.ciudad} · Desde{" "}
              {perfil.fechaRegistro}
            </Text>
            {usuario?.correo ? (
              <Text style={styles.metaCorreo} numberOfLines={1}>
                {usuario.correo}
              </Text>
            ) : null}
          </View>

          {fotoActiva ? (
            <Image
              source={{ uri: fotoActiva }}
              style={styles.avatarImagen}
              accessibilityLabel="Foto de perfil"
            />
          ) : (
            <View
              style={styles.avatarGenerico}
              accessibilityLabel="Avatar genérico de perfil"
            >
              <Text style={styles.avatarTexto}>{inicialesMostradas}</Text>
            </View>
          )}

          <View style={styles.tarjetaReputacion}>
            <Text style={styles.etiquetaMetrica}>Reputación</Text>
            <Text style={styles.valorReputacion}>
              {perfil.reputacion.toFixed(1)}
            </Text>
          </View>
        </View>

        {/* Botón para alternar modo edición */}
        <View style={styles.filaAccionEdicion}>
          <Pressable
            style={styles.botonEditar}
            onPress={() => navigation.navigate("PanelVendedor")}
            accessibilityRole="button"
            accessibilityLabel="Mi panel de vendedor"
          >
            <Text style={styles.textoBotonEditar}>Mi panel</Text>
          </Pressable>
          <Pressable
            style={styles.botonEditar}
            onPress={() => navigation.navigate("MisPedidos", {})}
            accessibilityRole="button"
            accessibilityLabel="Mis compras y ventas"
          >
            <Text style={styles.textoBotonEditar}>Compras y ventas</Text>
          </Pressable>
          {esVerificador(usuario?.roles) ? (
            <Pressable
              style={styles.botonEditar}
              onPress={() => navigation.navigate("PanelVerificador")}
              accessibilityRole="button"
              accessibilityLabel="Verificar artículos"
            >
              <Text style={styles.textoBotonEditar}>Verificar artículos</Text>
            </Pressable>
          ) : null}
          <Pressable
            style={styles.botonEditar}
            onPress={editando ? () => setEditando(false) : abrirEdicion}
          >
            <Text style={styles.textoBotonEditar}>
              {editando ? "Cancelar edición" : "Editar perfil"}
            </Text>
          </Pressable>
        </View>

        {/* Formulario de edición: foto, nombre, ciudad y descripción */}
        {editando && (
          <View style={styles.panelSeccion}>
            <Text style={styles.tituloSeccion}>Editar perfil</Text>

            <Text style={styles.etiquetaCampo}>Foto de perfil</Text>
            <View style={styles.filaBotonesFoto}>
              <Pressable
                style={styles.botonSecundario}
                onPress={() => seleccionarFoto("camara")}
              >
                <Text style={styles.textoSecundario}>Cámara</Text>
              </Pressable>
              <Pressable
                style={styles.botonSecundario}
                onPress={() => seleccionarFoto("galeria")}
              >
                <Text style={styles.textoSecundario}>Galería</Text>
              </Pressable>
              <Pressable
                style={styles.botonQuitarFoto}
                onPress={() => {
                  setAvatarBorrador(undefined);
                  setAvisoFoto(null);
                }}
              >
                <Text style={styles.textoQuitarFoto}>Quitar foto</Text>
              </Pressable>
            </View>
            {avisoFoto && <Text style={styles.avisoTexto}>{avisoFoto}</Text>}

            <Text style={styles.etiquetaCampo}>Nombre</Text>
            <TextInput
              style={styles.input}
              value={nombreBorrador}
              onChangeText={setNombreBorrador}
              placeholder="Nombre completo o usuario"
              placeholderTextColor={colors.textSecondary}
            />

            <Text style={styles.etiquetaCampo}>Ciudad</Text>
            <View style={styles.filaCiudades}>
              {CIUDADES_DISPONIBLES.map((ciudad) => {
                const activa = ciudadBorrador === ciudad;
                return (
                  <Pressable
                    key={ciudad}
                    style={[
                      styles.chipCiudad,
                      activa && styles.chipCiudadActiva,
                    ]}
                    onPress={() => setCiudadBorrador(ciudad)}
                  >
                    <Text
                      style={[
                        styles.textoChipCiudad,
                        activa && styles.textoChipCiudadActiva,
                      ]}
                    >
                      {ciudad}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <TextInput
              style={styles.input}
              value={ciudadBorrador}
              onChangeText={setCiudadBorrador}
              placeholder="Ciudad"
              placeholderTextColor={colors.textSecondary}
            />

            <Text style={styles.etiquetaCampo}>Descripción</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              value={descripcionBorrador}
              onChangeText={setDescripcionBorrador}
              placeholder="Describe tu colección o forma de entrega..."
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={3}
            />

            <Pressable style={styles.botonGuardar} onPress={guardarCambios}>
              <Text style={styles.textoGuardar}>Guardar cambios</Text>
            </Pressable>
          </View>
        )}

        {/* Descripción del usuario */}
        {!editando && perfil.descripcion ? (
          <View style={styles.panelSeccion}>
            <Text style={styles.tituloSeccion}>Descripción</Text>
            <Text style={styles.textoComentario}>{perfil.descripcion}</Text>
          </View>
        ) : null}

        {/* Métricas mensuales centradas */}
        <View style={styles.columnaMetricas}>
          <View style={styles.tarjetaMetrica}>
            <Text style={styles.etiquetaMetrica}>Ventas del mes</Text>
            <Text style={styles.valorVentas}>{perfil.ventasMes}</Text>
          </View>

          <View style={styles.tarjetaMetrica}>
            <Text style={styles.etiquetaMetrica}>Trades del mes</Text>
            <Text style={styles.valorTrades}>{perfil.tradesMes}</Text>
          </View>
        </View>

        {/* Puntuación y Comentarios */}
        <View style={styles.panelSeccion}>
          <Text style={styles.tituloSeccion}>Puntuacion y Comentarios</Text>
          <View style={styles.listaResenas}>
            {perfil.resenas.map((resena) => (
              <View key={resena.id} style={styles.itemResena}>
                <Text style={styles.autorResena}>{resena.autor}</Text>
                <EstrellasRating valor={resena.estrellas} />
                <View style={styles.cajaComentario}>
                  <Text style={styles.textoComentario}>
                    {resena.comentario}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Mis Publicaciones */}
        <View style={styles.panelSeccion}>
          <Text style={styles.tituloSeccion}>Mis Publicaciones</Text>
          <View style={styles.gridPublicaciones}>
            {perfil.publicaciones.map((pub) => (
              <Pressable
                key={pub.id}
                style={styles.cardPublicacion}
                onPress={() => onPressPublicacion?.(pub.id)}
              >
                <Image
                  source={{ uri: pub.imagenUrl }}
                  style={styles.imagenCarta}
                  resizeMode="cover"
                />
                <Text style={styles.tituloCarta} numberOfLines={1}>
                  {pub.titulo}
                </Text>
                <Text style={styles.precioCarta}>
                  {formatearLempiras(pub.precioLps)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Botón Obtener Plan Premium */}
        {!perfil.esPremium && (
          <Pressable
            style={({ pressed }) => [
              styles.botonPremium,
              pressed && styles.botonPremiumPresionado,
            ]}
            onPress={onPressObtenerPremium}
          >
            <Text style={styles.textoBotonPremium}>Obtener Plan Premium</Text>
          </Pressable>
        )}

        {/* Cierre de sesión existente */}
        <View style={styles.accion}>
          <PrimaryButton title="Cerrar sesión" onPress={manejarCerrarSesion} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  contenedor: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  bloqueTitulo: {
    flex: 1,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h1,
  },
  subtituloNombre: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.bodySmall,
    marginTop: 2,
  },
  metaSubtitulo: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    marginTop: 2,
  },
  metaCorreo: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  avatarImagen: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.surface,
  },
  avatarGenerico: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarTexto: {
    color: colors.text,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h2,
  },
  tarjetaReputacion: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    minWidth: 108,
  },
  filaAccionEdicion: {
    flexDirection: "row",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  botonEditar: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  textoBotonEditar: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.small,
  },
  panelSeccion: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  tituloSeccion: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: fontSizes.body,
    marginBottom: 4,
  },
  etiquetaCampo: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.small,
    marginTop: 4,
  },
  filaBotonesFoto: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  botonSecundario: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  textoSecundario: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  botonQuitarFoto: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  textoQuitarFoto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  avisoTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
  },
  textarea: {
    minHeight: 74,
    textAlignVertical: "top",
  },
  filaCiudades: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  chipCiudad: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
  },
  chipCiudadActiva: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  textoChipCiudad: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  textoChipCiudadActiva: {
    color: colors.text,
    fontFamily: fonts.semibold,
  },
  botonGuardar: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    alignItems: "center",
    marginTop: spacing.xs,
  },
  textoGuardar: {
    color: colors.text,
    fontFamily: fonts.bold,
    fontSize: fontSizes.bodySmall,
  },
  columnaMetricas: {
    alignItems: "center",
    gap: spacing.md,
  },
  tarjetaMetrica: {
    width: "70%",
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
  },
  etiquetaMetrica: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.small,
    marginBottom: 4,
  },
  valorReputacion: {
    color: "#1B8E4B",
    fontFamily: fonts.h1,
    fontSize: fontSizes.h2,
  },
  valorVentas: {
    color: colors.text,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h1,
  },
  valorTrades: {
    color: "#6342FF",
    fontFamily: fonts.h1,
    fontSize: fontSizes.h1,
  },
  listaResenas: {
    gap: spacing.md,
  },
  itemResena: {
    gap: 2,
  },
  autorResena: {
    color: colors.textSecondary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.bodySmall,
  },
  cajaComentario: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginTop: 4,
  },
  textoComentario: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
    lineHeight: 18,
  },
  gridPublicaciones: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  cardPublicacion: {
    flex: 1,
  },
  imagenCarta: {
    width: "100%",
    aspectRatio: 0.72,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    marginBottom: spacing.xs,
  },
  tituloCarta: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.bodySmall,
  },
  precioCarta: {
    color: colors.primary,
    fontFamily: fonts.bold,
    fontSize: fontSizes.bodySmall,
    marginTop: 2,
  },
  botonPremium: {
    alignSelf: "flex-start",
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  botonPremiumPresionado: {
    opacity: 0.85,
  },
  textoBotonPremium: {
    color: colors.primary,
    fontFamily: fonts.bold,
    fontSize: fontSizes.body,
  },
  accion: {
    marginTop: spacing.xs,
  },
});
