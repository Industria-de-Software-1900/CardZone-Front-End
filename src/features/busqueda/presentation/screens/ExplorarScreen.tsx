import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BarraInferior } from "../../../../components/BarraInferior";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { SelectField } from "../../../../components/SelectField";
import { TopNavBar } from "../../../../components/TopNavBar";
import { TarjetaPublicacion } from "../../../../components/TarjetaPublicacion";
import { useEsMovil } from "../../../../components/useEsMovil";
import { formatearLempiras } from "../../../../core/format/moneda";
import { navegarDesdeBarraInferior } from "../../../../navigation/useNavegacionInferior";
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
import { describirFiltrosActivos } from "../../domain/services/describirFiltros";
import {
  claveDeEstado,
  estadoAParams,
  paramsAEstado,
} from "../../domain/services/parametrosUrl";
import { ChipsFiltrosActivos } from "../components/ChipsFiltrosActivos";
import { EstadoSinResultados } from "../components/EstadoSinResultados";
import { PanelFiltros } from "../components/PanelFiltros";
import { PestanasCategoria } from "../components/PestanasCategoria";
import { useDependenciasBusqueda } from "../DependenciasBusqueda";
import { useBusqueda } from "../hooks/useBusqueda";
import { useCatalogosBusqueda } from "../hooks/useCatalogosBusqueda";
import { usePanelFiltros } from "../hooks/usePanelFiltros";
import { OPCIONES_ORDEN, ordenDeId } from "../opcionesBusqueda";

type Props = NativeStackScreenProps<AuthStackParamList, "Explorar">;

const ESQUELETOS = [0, 1, 2, 3];
const ANCHO_TRES_COLUMNAS = 600;
const ANCHO_CUATRO_COLUMNAS = 900;

/** Completa la última fila con huecos para que sus tarjetas no se estiren a todo el ancho. */
function conHuecos<T extends { id: string }>(
  items: readonly T[],
  columnas: number,
): (T | { id: string; hueco: true })[] {
  const faltan = (columnas - (items.length % columnas)) % columnas;
  const huecos = Array.from({ length: faltan }, (_, n) => ({
    id: `hueco-${n}`,
    hueco: true as const,
  }));
  return [...items, ...huecos];
}

function columnasPara(ancho: number): number {
  if (ancho >= ANCHO_CUATRO_COLUMNAS) return 4;
  return ancho >= ANCHO_TRES_COLUMNAS ? 3 : 2;
}

/**
 * Explorar: búsqueda por texto (a los 300 ms), pestañas de categoría, panel de filtros, orden,
 * chips de filtros activos y cuadrícula con scroll infinito. En web, los filtros viajan en la URL.
 */
export function ExplorarScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { estaAutenticado, usuario, cerrarSesion } = useAuthState();
  const { buscarPublicaciones, obtenerCatalogosBusqueda } =
    useDependenciasBusqueda();
  const [modalPerfilVisible, setModalPerfilVisible] = useState(false);
  const [cerrandoSesion, setCerrandoSesion] = useState(false);

  const vm = useBusqueda(buscarPublicaciones, paramsAEstado(route.params));
  const catalogos = useCatalogosBusqueda(obtenerCatalogosBusqueda);
  const panel = usePanelFiltros(vm.filtros, vm.aplicarFiltros);
  const columnas = columnasPara(width);
  const esMovil = useEsMovil();

  // URL ⇄ pantalla: lo que cambia aquí se escribe en los parámetros de la ruta…
  const claveParams = claveDeEstado(paramsAEstado(route.params));
  const claveEstado = claveDeEstado(vm.estado);
  const ultimaEscrita = useRef(claveParams);
  useEffect(() => {
    ultimaEscrita.current = claveEstado;
    if (claveEstado !== claveParams)
      navigation.setParams(estadoAParams(vm.estado));
    // Solo cuando cambia la búsqueda, no la ruta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claveEstado]);
  // …y si la ruta cambia desde fuera (otra pantalla, atrás del navegador), la pantalla la sigue.
  useEffect(() => {
    if (claveParams === ultimaEscrita.current) return;
    ultimaEscrita.current = claveParams;
    vm.reiniciar(paramsAEstado(route.params));
    // Solo reacciona a la ruta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claveParams]);

  const chips = useMemo(
    () => describirFiltrosActivos(vm.filtros, catalogos.catalogos),
    [vm.filtros, catalogos.catalogos],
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

  const pie = vm.cargandoMas ? (
    <ActivityIndicator color={colors.primary} style={styles.cargandoMas} />
  ) : vm.items.length > 0 && !vm.hayMas ? (
    <Text style={styles.fin}>Ya vio todas las publicaciones</Text>
  ) : undefined;

  return (
    <View style={styles.pantalla}>
      <TopNavBar
        key={vm.versionExterna}
        estaAutenticado={estaAutenticado}
        valorInicialBusqueda={vm.texto}
        onCambiarBusqueda={vm.cambiarTexto}
        onBuscar={vm.buscarAhora}
        onLogin={() => navigation.navigate("Login")}
        onExplorar={() => navigation.navigate("Inicio")}
        onPerfil={() => setModalPerfilVisible(true)}
        onVender={() => navigation.navigate("PublicarPaso1")}
      />

      <View style={styles.contenedor}>
        <PestanasCategoria
          categorias={catalogos.catalogos?.categorias ?? []}
          seleccionada={vm.filtros.categoria}
          onSeleccionar={vm.cambiarCategoria}
        />

        <View style={styles.controles}>
          <Pressable
            onPress={panel.abrir}
            accessibilityRole="button"
            accessibilityLabel={
              chips.length > 0 ? `Filtros, ${chips.length} activos` : "Filtros"
            }
            style={styles.botonFiltros}
          >
            <Text style={styles.botonFiltrosTexto}>
              Filtros{chips.length > 0 ? ` (${chips.length})` : ""}
            </Text>
          </Pressable>
          <View style={styles.orden}>
            <SelectField
              label="Ordenar por"
              valorId={vm.filtros.orden}
              opciones={OPCIONES_ORDEN}
              onSeleccionar={(id) => {
                const orden = ordenDeId(id);
                if (orden) vm.cambiarOrden(orden);
              }}
            />
          </View>
        </View>

        <ChipsFiltrosActivos filtros={chips} onQuitar={vm.quitar} />

        {vm.cargando ? (
          <View
            style={styles.esqueletos}
            accessibilityLabel="Buscando publicaciones"
            accessibilityRole="progressbar"
          >
            {ESQUELETOS.map((n) => (
              <View key={n} style={styles.esqueleto} />
            ))}
          </View>
        ) : vm.error ? (
          <View style={styles.estado}>
            <ErrorMessage message={vm.error} />
            <PrimaryButton title="Reintentar" onPress={vm.reintentar} />
          </View>
        ) : vm.items.length === 0 ? (
          <EstadoSinResultados
            consulta={vm.consulta}
            hayFiltros={chips.length > 0}
            onQuitarFiltros={vm.limpiarFiltros}
          />
        ) : (
          <FlatList
            key={columnas}
            data={conHuecos(vm.items, columnas)}
            numColumns={columnas}
            keyExtractor={(item) => item.id}
            columnWrapperStyle={styles.filaColumnas}
            contentContainerStyle={{
              paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.md,
            }}
            showsVerticalScrollIndicator={false}
            onEndReached={vm.cargarMas}
            onEndReachedThreshold={0.5}
            ListHeaderComponent={
              <Text style={styles.resumen} accessibilityLiveRegion="polite">
                {vm.total} {vm.total === 1 ? "resultado" : "resultados"}
                {vm.consulta === "" ? "" : ` para «${vm.consulta}»`}
              </Text>
            }
            ListFooterComponent={pie}
            renderItem={({ item }) =>
              "hueco" in item ? (
                <View style={styles.celda} />
              ) : (
                <View style={styles.celda}>
                  <TarjetaPublicacion
                    titulo={item.titulo}
                    precioTexto={
                      item.precio === null
                        ? "Acepta trade"
                        : formatearLempiras(item.precio)
                    }
                    condicion={
                      item.condicionVerificada ?? item.condicionDeclarada
                    }
                    fotoUrl={item.fotoPrincipal}
                    detalle={`${item.ciudad}${item.vendedor.identidadVerificada ? " · ✓ Verificado" : ""}`}
                    onPress={() =>
                      navigation.navigate("PublicacionDetalle", { id: item.id })
                    }
                  />
                </View>
              )
            }
          />
        )}
      </View>

      {esMovil ? (
        <BarraInferior
          activa="explorar"
          onSeleccionar={(p) =>
            navegarDesdeBarraInferior(navigation, estaAutenticado, p, () =>
              setModalPerfilVisible(true),
            )
          }
        />
      ) : null}

      <PanelFiltros
        panel={panel}
        catalogos={catalogos.catalogos}
        cargandoCatalogos={catalogos.cargando}
        errorCatalogos={catalogos.error}
        onReintentarCatalogos={catalogos.reintentar}
      />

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
  contenedor: {
    flex: 1,
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  controles: { flexDirection: "row", alignItems: "flex-end", gap: spacing.md },
  orden: { flex: 1 },
  botonFiltros: {
    height: 52,
    minWidth: MIN_TOUCH,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  botonFiltrosTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  resumen: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
    marginBottom: spacing.md,
  },
  filaColumnas: { gap: spacing.lg, marginBottom: spacing.lg },
  celda: { flex: 1 },
  esqueletos: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.lg,
    paddingTop: spacing.md,
  },
  esqueleto: {
    width: "46%",
    aspectRatio: 0.72,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  estado: { gap: spacing.lg, paddingVertical: spacing.lg },
  cargandoMas: { paddingVertical: spacing.lg },
  fin: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
    textAlign: "center",
    paddingVertical: spacing.lg,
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
