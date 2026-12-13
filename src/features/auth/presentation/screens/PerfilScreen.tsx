import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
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
import {
  esAdministrador,
  esVerificador,
} from "../../../../core/verificacion/estadoVerificacion";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";
import {
  DESCRIPCION_MAXIMA,
  esPlanPremium,
  textoMiembroDesde,
} from "../../../cuenta/domain/Cuenta";
import {
  AvatarPerfil,
  GrillaAnuncios,
} from "../../../cuenta/presentation/components/PerfilComponentes";
import { useDependenciasCuenta } from "../../../cuenta/presentation/DependenciasCuenta";
import { useMiPerfil } from "../../../cuenta/presentation/hooks/usePerfil";
import { useDependenciasAuth } from "../DependenciasAuth";
import { useCiudades } from "../hooks/useCiudades";

type Props = NativeStackScreenProps<AuthStackParamList, "Perfil">;

/** Mi perfil (HU-01.5): datos reales del backend, edición y cambio de foto. */
export function PerfilScreen({ navigation }: Props) {
  const { usuario, estaAutenticado, cerrarSesion } = useAuthState();
  const m = useMiPerfil(useDependenciasCuenta(), usuario?.id ?? null);
  const { ciudades } = useCiudades(useDependenciasAuth().listarCiudades);

  const salir = async () => {
    await cerrarSesion();
    navigation.reset({ index: 0, routes: [{ name: "Login" }] });
  };

  const p = m.perfil;
  const b = m.borrador;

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
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {m.cargando ? (
          <ActivityIndicator
            color={colors.primary}
            accessibilityLabel="Cargando perfil"
          />
        ) : !p ? (
          <View style={styles.panel}>
            <Text style={styles.textoSecundario}>{m.mensajeError}</Text>
            <PrimaryButton title="Reintentar" onPress={m.recargar} />
          </View>
        ) : (
          <>
            <View style={styles.cabecera}>
              <View style={styles.bloqueTitulo}>
                <Text style={styles.titulo} accessibilityRole="header">
                  Mi Perfil
                </Text>
                <Text style={styles.nombre} numberOfLines={1}>
                  {p.nombreUsuario}
                </Text>
                <Text style={styles.textoSecundario} numberOfLines={2}>
                  {[p.ciudad, textoMiembroDesde(p.fechaRegistro)]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
                {usuario?.correo ? (
                  <Text style={styles.textoSecundario} numberOfLines={1}>
                    {usuario.correo}
                  </Text>
                ) : null}
              </View>
              <AvatarPerfil
                fotoUrl={p.fotoUrl}
                nombre={b?.nombreUsuario || p.nombreUsuario}
                tamano={60}
              />
              <View style={styles.tarjetaReputacion}>
                <Text style={styles.etiqueta}>Reputación</Text>
                <Text style={styles.valorReputacion}>
                  {p.calificacion !== null ? p.calificacion.toFixed(1) : "—"}
                </Text>
              </View>
            </View>

            <View style={styles.filaAcciones}>
              <Boton
                texto="Mi panel"
                onPress={() => navigation.navigate("PanelVendedor")}
              />
              <Boton
                texto="Compras y ventas"
                onPress={() => navigation.navigate("MisPedidos", {})}
              />
              <Boton
                texto="Mensajes"
                onPress={() => navigation.navigate("Conversaciones")}
              />
              <Boton
                texto="Usuarios bloqueados"
                onPress={() => navigation.navigate("UsuariosBloqueados")}
              />
              <Boton
                texto="Mis deseos"
                onPress={() => navigation.navigate("MisDeseos")}
              />
              <Boton
                texto="Mis alertas"
                onPress={() => navigation.navigate("MisAlertas")}
              />
              <Boton
                texto="Notificaciones"
                onPress={() => navigation.navigate("Notificaciones")}
              />
              <Boton
                texto="Preferencias de avisos"
                onPress={() => navigation.navigate("PreferenciasNotificacion")}
              />
              <Boton
                texto="Verificar cuenta"
                onPress={() =>
                  navigation.navigate("Verificar", {
                    destinoTrasVerificar: "Perfil",
                  })
                }
              />
              {esVerificador(usuario?.roles) ? (
                <Boton
                  texto="Verificar artículos"
                  onPress={() => navigation.navigate("PanelVerificador")}
                />
              ) : null}
              {esAdministrador(usuario?.roles) ? (
                <Boton
                  texto="Precios (admin)"
                  onPress={() => navigation.navigate("PreciosAdmin")}
                />
              ) : null}
              <Boton
                texto={m.editando ? "Cancelar edición" : "Editar perfil"}
                onPress={m.editando ? m.cancelar : m.editar}
              />
            </View>

            {m.aviso ? (
              <Text style={styles.aviso} accessibilityRole="alert">
                {m.aviso}
              </Text>
            ) : null}

            {b ? (
              <View style={styles.panel}>
                <Text style={styles.tituloSeccion}>Editar perfil</Text>

                <Text style={styles.etiqueta}>Foto de perfil</Text>
                <View style={styles.filaAcciones}>
                  {m.puedeTomarFoto ? (
                    <Boton
                      texto="Cámara"
                      onPress={() => void m.cambiarFoto("camara")}
                    />
                  ) : null}
                  <Boton
                    texto={m.puedeTomarFoto ? "Galería" : "Elegir imagen"}
                    onPress={() => void m.cambiarFoto("galeria")}
                  />
                  {m.subiendoFoto ? (
                    <ActivityIndicator
                      color={colors.primary}
                      accessibilityLabel="Subiendo foto"
                    />
                  ) : null}
                </View>

                <TextField
                  label="Nombre de usuario"
                  value={b.nombreUsuario}
                  onChangeText={(t) => m.cambiar("nombreUsuario", t)}
                  error={m.errores.nombreUsuario}
                  autoCapitalize="none"
                  autoCorrect={false}
                />

                <Text style={styles.etiqueta}>Ciudad</Text>
                {ciudades.length > 0 ? (
                  <View style={styles.filaChips}>
                    {ciudades.map((c) => {
                      const activa = b.ciudad === c.nombre;
                      return (
                        <Pressable
                          key={c.id}
                          style={[styles.chip, activa && styles.chipActivo]}
                          onPress={() => m.cambiar("ciudad", c.nombre)}
                          accessibilityRole="radio"
                          accessibilityState={{ selected: activa }}
                        >
                          <Text
                            style={[
                              styles.textoChip,
                              activa && styles.textoChipActivo,
                            ]}
                          >
                            {c.nombre}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : (
                  <TextField
                    label="Ciudad"
                    value={b.ciudad}
                    onChangeText={(t) => m.cambiar("ciudad", t)}
                  />
                )}
                {m.errores.ciudad ? (
                  <Text style={styles.error}>{m.errores.ciudad}</Text>
                ) : null}

                <TextField
                  label="Descripción"
                  value={b.descripcion}
                  onChangeText={(t) => m.cambiar("descripcion", t)}
                  error={m.errores.descripcion}
                  hint={`${b.descripcion.length}/${DESCRIPCION_MAXIMA}`}
                  placeholder="Describe tu colección o forma de entrega…"
                  multiline
                />

                <PrimaryButton
                  title="Guardar cambios"
                  loading={m.guardando}
                  onPress={() => void m.guardar()}
                />
              </View>
            ) : p.descripcion ? (
              <View style={styles.panel}>
                <Text style={styles.tituloSeccion}>Descripción</Text>
                <Text style={styles.texto}>{p.descripcion}</Text>
              </View>
            ) : null}

            <View style={styles.tarjetaMetrica}>
              <Text style={styles.etiqueta}>Ventas completadas</Text>
              <Text style={styles.valorVentas}>{p.ventasCompletadas}</Text>
            </View>

            <View style={styles.panel}>
              <Text style={styles.tituloSeccion}>Mis Publicaciones</Text>
              <GrillaAnuncios
                anuncios={p.anuncios}
                onAbrir={(id) =>
                  navigation.navigate("DetallePublicacion", { id })
                }
                vacio="Aún no tienes anuncios activos."
              />
            </View>

            {!esPlanPremium(p.plan) ? (
              <Pressable
                style={styles.botonPremium}
                onPress={() =>
                  navigation.navigate("Proximamente", {
                    titulo: "Plan Premium",
                  })
                }
                accessibilityRole="button"
              >
                <Text style={styles.textoPremium}>Obtener Plan Premium</Text>
              </Pressable>
            ) : null}
          </>
        )}

        <PrimaryButton title="Cerrar sesión" onPress={() => void salir()} />
      </ScrollView>
    </View>
  );
}

function Boton({ texto, onPress }: { texto: string; onPress: () => void }) {
  return (
    <Pressable
      style={styles.boton}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={texto}
    >
      <Text style={styles.textoBoton}>{texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  contenedor: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  bloqueTitulo: { flex: 1 },
  titulo: { color: colors.text, fontFamily: fonts.h1, fontSize: fontSizes.h1 },
  nombre: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.bodySmall,
    marginTop: 2,
  },
  textoSecundario: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    marginTop: 2,
  },
  tarjetaReputacion: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: "center",
  },
  valorReputacion: {
    color: colors.success,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h2,
  },
  filaAcciones: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
  boton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  textoBoton: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.small,
  },
  aviso: {
    color: colors.textSecondary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.small,
  },
  panel: {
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
  },
  etiqueta: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.small,
  },
  texto: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
    lineHeight: 18,
  },
  error: {
    color: colors.error,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  filaChips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  chip: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
  },
  chipActivo: { backgroundColor: colors.primary, borderColor: colors.primary },
  textoChip: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  textoChipActivo: { color: colors.text, fontFamily: fonts.semibold },
  tarjetaMetrica: {
    alignSelf: "center",
    width: "70%",
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    alignItems: "center",
  },
  valorVentas: {
    color: colors.text,
    fontFamily: fonts.h1,
    fontSize: fontSizes.h1,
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
  textoPremium: {
    color: colors.primary,
    fontFamily: fonts.bold,
    fontSize: fontSizes.body,
  },
});
