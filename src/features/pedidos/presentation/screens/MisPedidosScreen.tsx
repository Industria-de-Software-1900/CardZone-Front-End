import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Esqueleto } from "../../../../components/Esqueleto";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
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
  ESTADOS_PEDIDO,
  esEstadoPedido,
  etiquetaEstado,
  type EstadoPedido,
  type PedidoResumen,
  type TipoHistorial,
} from "../../domain/entities/Pedido";
import { FilaPedido } from "../components/FilaPedido";
import { useDependenciasPedidos } from "../DependenciasPedidos";
import { useHistorialPedidos } from "../hooks/useHistorialPedidos";

type Props = NativeStackScreenProps<AuthStackParamList, "MisPedidos">;

const PESTANAS: { tipo: TipoHistorial; texto: string }[] = [
  { tipo: "compras", texto: "Compras" },
  { tipo: "ventas", texto: "Ventas" },
];

const MENSAJE_ERROR = {
  red: "Revisa tu conexión e inténtalo de nuevo.",
  servidor: "No pudimos cargar tu historial. Inténtalo de nuevo.",
  sesion: "Tu sesión expiró.",
} as const;

/**
 * Historial de compras y ventas (HU-05.x). Pestaña y estado van en los
 * parámetros de la ruta (en web quedan en la URL: /mis-pedidos?tipo=ventas).
 */
export function MisPedidosScreen({ navigation, route }: Props) {
  const { listarPedidos } = useDependenciasPedidos();
  const { estaAutenticado } = useAuthState();
  const tipo: TipoHistorial =
    route.params?.tipo === "ventas" ? "ventas" : "compras";
  const estado: EstadoPedido | null = esEstadoPedido(route.params?.estado)
    ? route.params.estado
    : null;
  const vm = useHistorialPedidos(listarPedidos, tipo, estado);

  useEffect(() => {
    if (!estaAutenticado || vm.sesionExpirada) navigation.replace("Login");
  }, [estaAutenticado, vm.sesionExpirada, navigation]);

  const cambiar = (params: { tipo: TipoHistorial; estado?: EstadoPedido }) =>
    navigation.setParams({ tipo: params.tipo, estado: params.estado });

  const abrir = (p: PedidoResumen) =>
    navigation.navigate("SeguimientoPedido", {
      id: p.id,
      ...(p.metodoPago ? { metodoPago: p.metodoPago } : {}),
      estado: p.estado,
      contraparte: p.contraparte,
    });

  const vacio =
    tipo === "compras"
      ? {
          icono: "🛒",
          titulo: estado ? "Sin compras en este estado" : "Aún no has comprado",
          mensaje: "Explora el catálogo y encuentra tu próxima carta o juego.",
          accion: {
            texto: "Explorar",
            onPress: () => navigation.navigate("Explorar"),
          },
        }
      : {
          icono: "🏷️",
          titulo: estado ? "Sin ventas en este estado" : "Aún no has vendido",
          mensaje: "Publica un anuncio para empezar a vender.",
          accion: {
            texto: "Publicar",
            onPress: () => navigation.navigate("PublicarPaso1"),
          },
        };

  const contenidoVacio = () => {
    if (vm.cargando) {
      return (
        <View style={styles.lista}>
          {[0, 1, 2].map((i) => (
            <Esqueleto key={i} alto={112} estilo={styles.esqueleto} />
          ))}
        </View>
      );
    }
    if (vm.error && vm.error !== "sesion") {
      return (
        <EstadoVacio
          icono="⚠️"
          titulo="Algo salió mal"
          mensaje={MENSAJE_ERROR[vm.error]}
          accion={{ texto: "Reintentar", onPress: vm.reintentar }}
        />
      );
    }
    return <EstadoVacio {...vacio} />;
  };

  return (
    <MarcoPrincipal pestana="perfil">
      <FlatList
        data={vm.items}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => (
          <FilaPedido pedido={item} tipo={tipo} onPress={() => abrir(item)} />
        )}
        ItemSeparatorComponent={Separador}
        contentContainerStyle={styles.contenido}
        onEndReached={vm.cargarMas}
        onEndReachedThreshold={0.5}
        ListHeaderComponent={
          <View style={styles.encabezado}>
            <Text style={styles.tituloPantalla} accessibilityRole="header">
              Mis compras y ventas
            </Text>
            <View style={styles.pestanas} accessibilityRole="tablist">
              {PESTANAS.map((p) => {
                const activa = p.tipo === tipo;
                return (
                  <Pressable
                    key={p.tipo}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: activa }}
                    onPress={() => !activa && cambiar({ tipo: p.tipo })}
                    style={[styles.pestana, activa && styles.pestanaActiva]}
                  >
                    <Text
                      style={[
                        styles.pestanaTexto,
                        activa && styles.pestanaTextoActiva,
                      ]}
                    >
                      {p.texto}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chips}
            >
              <Chip
                texto="Todos"
                activo={estado === null}
                onPress={() => cambiar({ tipo })}
              />
              {ESTADOS_PEDIDO.map((e) => (
                <Chip
                  key={e}
                  texto={etiquetaEstado(e)}
                  activo={estado === e}
                  onPress={() => cambiar({ tipo, estado: e })}
                />
              ))}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={contenidoVacio()}
        ListFooterComponent={
          vm.items.length === 0 ? undefined : vm.cargandoMas ? (
            <ActivityIndicator color={colors.primary} style={styles.pie} />
          ) : vm.error && vm.error !== "sesion" ? (
            <Pressable
              onPress={vm.reintentar}
              accessibilityRole="button"
              style={styles.reintentar}
            >
              <Text style={styles.reintentarTexto}>
                No se pudieron cargar más. Reintentar
              </Text>
            </Pressable>
          ) : undefined
        }
      />
    </MarcoPrincipal>
  );
}

function Separador() {
  return <View style={styles.separador} />;
}

function Chip({
  texto,
  activo,
  onPress,
}: {
  texto: string;
  activo: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: activo }}
      style={[styles.chip, activo && styles.chipActivo]}
    >
      <Text style={[styles.chipTexto, activo && styles.chipTextoActivo]}>
        {texto}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  contenido: {
    padding: spacing.lg,
    width: "100%",
    maxWidth: 840,
    alignSelf: "center",
    flexGrow: 1,
  },
  encabezado: { gap: spacing.md, marginBottom: spacing.lg },
  tituloPantalla: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  pestanas: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    padding: spacing.xs,
  },
  pestana: {
    flex: 1,
    minHeight: MIN_TOUCH - spacing.sm,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
  },
  pestanaActiva: { backgroundColor: colors.primary },
  pestanaTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  pestanaTextoActiva: { color: colors.onPrimary },
  chips: { gap: spacing.sm },
  chip: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActivo: { borderColor: colors.primary, backgroundColor: colors.surface },
  chipTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
  },
  chipTextoActivo: { color: colors.primary },
  lista: { gap: spacing.md },
  esqueleto: { borderRadius: radius.lg },
  separador: { height: spacing.md },
  pie: { marginVertical: spacing.lg },
  reintentar: {
    minHeight: MIN_TOUCH,
    alignItems: "center",
    justifyContent: "center",
  },
  reintentarTexto: { color: colors.primary, fontFamily: fonts.label },
});
