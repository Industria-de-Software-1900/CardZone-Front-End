import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Esqueleto } from "../../../../components/Esqueleto";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { EtiquetaCondicion } from "../../../../components/EtiquetaCondicion";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import { usePaginado } from "../../../../core/paginacion/usePaginado";
import { esVerificador } from "../../../../core/verificacion/estadoVerificacion";
import { MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  sizes,
  spacing,
} from "../../../../theme/tokens";
import { formatearFechaPedido } from "../../../pedidos/domain/entities/Pedido";
import { SinRolVerificador } from "../components/AccesoVerificador";
import { useDependenciasVerificacion } from "../DependenciasVerificacion";
import { mensajeVerificacionFallo } from "../mensajesVerificacion";

type Props = NativeStackScreenProps<AuthStackParamList, "PanelVerificador">;

/** Cola de verificaciones pendientes (solo rol Verificador). */
export function PanelVerificadorScreen({ navigation }: Props) {
  const { usuario, estaAutenticado } = useAuthState();
  const permitido = esVerificador(usuario?.roles);

  useEffect(() => {
    if (!estaAutenticado) navigation.replace("Login");
  }, [estaAutenticado, navigation]);

  return (
    <MarcoPrincipal pestana="perfil">
      {permitido ? (
        <Cola
          onAbrir={(id) => navigation.navigate("ReporteVerificacion", { id })}
          onSesion={() => navigation.replace("Login")}
        />
      ) : (
        <SinRolVerificador onVolver={() => navigation.navigate("Perfil")} />
      )}
    </MarcoPrincipal>
  );
}

function Cola({
  onAbrir,
  onSesion,
}: {
  onAbrir: (id: string) => void;
  onSesion: () => void;
}) {
  const { listarPendientes } = useDependenciasVerificacion();
  const cargar = useCallback(
    (pagina: number) => listarPendientes.ejecutar(pagina),
    [listarPendientes],
  );
  const vm = usePaginado("pendientes", cargar);

  useEffect(() => {
    if (vm.error?.tipo === "sesion") onSesion();
  }, [vm.error, onSesion]);

  return (
    <FlatList
      data={vm.items}
      keyExtractor={(s) => s.id}
      contentContainerStyle={styles.contenido}
      onEndReached={vm.cargarMas}
      onEndReachedThreshold={0.5}
      ItemSeparatorComponent={Separador}
      ListHeaderComponent={
        <Text style={styles.titulo} accessibilityRole="header">
          Verificaciones pendientes
        </Text>
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={() => onAbrir(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`${item.titulo}. Revisar y enviar reporte`}
          style={styles.fila}
        >
          {item.fotoUrl ? (
            <Image source={{ uri: item.fotoUrl }} style={styles.foto} />
          ) : (
            <View style={[styles.foto, styles.sinFoto]} />
          )}
          <View style={styles.cuerpo}>
            <Text style={styles.nombre} numberOfLines={2}>
              {item.titulo}
            </Text>
            <View style={styles.filaMeta}>
              <EtiquetaCondicion codigo={item.condicionDeclarada} />
              <Text style={styles.meta}>declarada</Text>
            </View>
            <Text style={styles.meta} numberOfLines={1}>
              {[item.vendedor, formatearFechaPedido(item.solicitadaEn)]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      )}
      ListEmptyComponent={
        vm.cargando ? (
          <View style={styles.esqueletos}>
            {[0, 1, 2].map((i) => (
              <Esqueleto key={i} alto={104} />
            ))}
          </View>
        ) : vm.error ? (
          <EstadoVacio
            icono="⚠️"
            titulo="No pudimos cargar la cola"
            mensaje={mensajeVerificacionFallo(vm.error)}
            accion={{ texto: "Reintentar", onPress: vm.reintentar }}
          />
        ) : (
          <EstadoVacio
            icono="✅"
            titulo="No hay verificaciones pendientes"
            mensaje="Cuando un vendedor pida verificar un artículo aparecerá aquí."
          />
        )
      }
      ListFooterComponent={
        vm.cargandoMas ? (
          <ActivityIndicator color={colors.primary} style={styles.pie} />
        ) : undefined
      }
    />
  );
}

function Separador() {
  return <View style={styles.separador} />;
}

const styles = StyleSheet.create({
  contenido: {
    padding: spacing.lg,
    width: "100%",
    maxWidth: 840,
    alignSelf: "center",
    flexGrow: 1,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
    marginBottom: spacing.lg,
  },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: MIN_TOUCH,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  foto: {
    width: sizes.miniatura,
    height: sizes.miniatura,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  sinFoto: { borderWidth: 1, borderColor: colors.border },
  cuerpo: { flex: 1, gap: spacing.xs },
  nombre: { color: colors.text, fontFamily: fonts.label, fontSize: 14 },
  filaMeta: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  meta: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  chevron: { color: colors.textSecondary, fontSize: fontSizes.icon },
  esqueletos: { gap: spacing.md },
  separador: { height: spacing.md },
  pie: { marginVertical: spacing.lg },
});
