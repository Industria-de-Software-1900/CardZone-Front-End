import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { EsqueletoTarjeta } from "../../../../components/Esqueleto";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { TarjetaPublicacion } from "../../../../components/TarjetaPublicacion";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import { useCiudades } from "../../../auth/presentation/hooks/useCiudades";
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
  filtrosDesdeParametros,
  hayFiltrosActivos,
  ORDENES,
  parametrosDesdeFiltros,
  quitarFiltro,
  type FiltrosBusqueda,
  type OrdenBusqueda,
} from "../../domain/entities/FiltrosBusqueda";
import { OPCIONES_FILTRO_VACIAS } from "../../domain/entities/OpcionesFiltro";
import { chipsDeFiltros } from "../chipsFiltros";
import { PanelFiltros } from "../components/PanelFiltros";
import { useDependenciasCatalogo } from "../DependenciasCatalogo";
import { useBusqueda } from "../hooks/useBusqueda";
import { useTextoBusqueda } from "../hooks/useTextoBusqueda";

type Props = NativeStackScreenProps<AuthStackParamList, "Busqueda">;

/** Figma Buscador y Resultados (Cartas / Videojuegos / filtro). */
export function BuscarScreen({ navigation, route }: Props) {
  const deps = useDependenciasCatalogo();
  const { width } = useWindowDimensions();
  const columnas = width >= 1000 ? 4 : width >= 680 ? 3 : 2;

  // La ruta es la fuente de verdad: en web los filtros quedan en la URL.
  const filtros = useMemo(
    () => filtrosDesdeParametros(route.params),
    [route.params],
  );
  const aplicar = useCallback(
    (nuevos: FiltrosBusqueda) =>
      navigation.setParams(parametrosDesdeFiltros(nuevos)),
    [navigation],
  );

  // Búsqueda al escribir con espera de 300 ms.
  const [texto, setTexto] = useTextoBusqueda(filtros, aplicar);

  const opciones = useConsulta(
    useCallback(
      () => deps.obtenerOpcionesFiltro.ejecutar(),
      [deps.obtenerOpcionesFiltro],
    ),
  );
  const opcionesFiltro = opciones.datos ?? OPCIONES_FILTRO_VACIAS;
  const { ciudades } = useCiudades(deps.listarCiudades);
  const opcionesCiudad = useMemo(
    () => ciudades.map((c) => ({ id: c.nombre, etiqueta: c.nombre })),
    [ciudades],
  );

  const busqueda = useBusqueda(deps.buscarPublicaciones, filtros);
  const chips = chipsDeFiltros(filtros, opcionesFiltro);
  const { estaAutenticado } = useAuthState();
  const crearAlerta = () => {
    if (!estaAutenticado) return navigation.navigate("Login");
    navigation.navigate("NuevaAlerta", {
      texto: filtros.q || undefined,
      categoriaId: filtros.categoria ?? undefined,
      condicion: filtros.condicion ?? undefined,
      ciudad: filtros.ciudad ?? undefined,
      precioMaximo:
        filtros.precioMax === null ? undefined : String(filtros.precioMax),
    });
  };
  const [panelVisible, setPanelVisible] = useState(false);
  const [ordenVisible, setOrdenVisible] = useState(false);

  const abrir = useCallback(
    (id: string) => navigation.navigate("DetallePublicacion", { id }),
    [navigation],
  );
  const limpiarTodo = () => {
    setTexto("");
    aplicar({ ...filtrosDesdeParametros({}), orden: filtros.orden });
  };

  const encabezado = (
    <View style={styles.encabezado}>
      <View style={styles.filaBusqueda}>
        <TextInput
          value={texto}
          onChangeText={setTexto}
          placeholder="Buscar Charizard, PS5, Zelda..."
          placeholderTextColor={colors.placeholder}
          style={styles.input}
          autoFocus={!filtros.q}
          returnKeyType="search"
          accessibilityLabel="Buscar"
          clearButtonMode="while-editing"
        />
        <Pressable
          onPress={() => setPanelVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={`Filtros${chips.length ? `, ${chips.length} activos` : ""}`}
          style={[
            styles.botonFiltros,
            chips.length > 0 && styles.botonFiltrosActivo,
          ]}
        >
          <Text style={styles.botonFiltrosTexto}>
            Filtros{chips.length ? ` (${chips.length})` : ""}
          </Text>
        </Pressable>
      </View>

      {chips.length > 0 ? (
        <View style={styles.chips}>
          {chips.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => aplicar(c.quita.reduce(quitarFiltro, filtros))}
              accessibilityRole="button"
              accessibilityLabel={`Quitar filtro ${c.etiqueta}`}
              style={styles.chip}
            >
              <Text style={styles.chipTexto}>{c.etiqueta} ✕</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={styles.filaOrden}>
        <Text style={styles.total} accessibilityLiveRegion="polite">
          {busqueda.cargando ? "Buscando…" : `${busqueda.total} resultados`}
        </Text>
        <Pressable
          onPress={() => setOrdenVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Cambiar orden"
          hitSlop={8}
        >
          <Text style={styles.orden}>
            {ORDENES.find((o) => o.id === filtros.orden)?.etiqueta} ▾
          </Text>
        </Pressable>
      </View>
      <Pressable
        onPress={crearAlerta}
        accessibilityRole="button"
        accessibilityLabel="Crear alerta con esta búsqueda"
        style={styles.alerta}
      >
        <Text style={styles.orden}>Avisarme de nuevos anuncios como este</Text>
      </Pressable>
    </View>
  );

  return (
    <MarcoPrincipal pestana="buscar">
      <FlatList
        key={columnas}
        data={busqueda.cargando ? [] : busqueda.items}
        numColumns={columnas}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={encabezado}
        columnWrapperStyle={styles.fila}
        contentContainerStyle={styles.lista}
        renderItem={({ item }) => (
          <View style={styles.celda}>
            <TarjetaPublicacion publicacion={item} onPress={abrir} />
          </View>
        )}
        onEndReached={busqueda.cargarMas}
        onEndReachedThreshold={0.6}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          busqueda.cargando ? (
            <View style={styles.fila}>
              {Array.from({ length: columnas }, (_, i) => (
                <EsqueletoTarjeta key={i} />
              ))}
            </View>
          ) : busqueda.error ? (
            <EstadoVacio
              icono="⚠️"
              titulo="No pudimos cargar los resultados"
              accion={{ texto: "Reintentar", onPress: busqueda.reintentar }}
            />
          ) : (
            <EstadoVacio
              icono="🔍"
              titulo="Sin resultados"
              mensaje={
                hayFiltrosActivos(filtros) || filtros.q
                  ? "Prueba quitando algunos filtros o buscando otra palabra."
                  : "Todavía no hay anuncios publicados."
              }
              accion={
                hayFiltrosActivos(filtros) || filtros.q
                  ? { texto: "Quitar filtros", onPress: limpiarTodo }
                  : undefined
              }
            />
          )
        }
        ListFooterComponent={
          busqueda.cargandoMas ? (
            <ActivityIndicator color={colors.primary} style={styles.pie} />
          ) : busqueda.error && busqueda.items.length > 0 ? (
            <Pressable
              onPress={busqueda.reintentar}
              style={styles.pie}
              accessibilityRole="button"
            >
              <Text style={styles.orden}>
                No se pudieron cargar más. Reintentar
              </Text>
            </Pressable>
          ) : undefined
        }
      />

      <PanelFiltros
        key={panelVisible ? "abierto" : "cerrado"}
        visible={panelVisible}
        filtros={filtros}
        opciones={opcionesFiltro}
        ciudades={opcionesCiudad}
        onCerrar={() => setPanelVisible(false)}
        onAplicar={(f) => {
          setPanelVisible(false);
          aplicar(f);
        }}
      />

      <SelectorOrden
        visible={ordenVisible}
        actual={filtros.orden}
        onCerrar={() => setOrdenVisible(false)}
        onElegir={(orden) => {
          setOrdenVisible(false);
          aplicar({ ...filtros, orden });
        }}
      />
    </MarcoPrincipal>
  );
}

function SelectorOrden({
  visible,
  actual,
  onElegir,
  onCerrar,
}: {
  visible: boolean;
  actual: OrdenBusqueda;
  onElegir: (o: OrdenBusqueda) => void;
  onCerrar: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCerrar}
    >
      <Pressable style={styles.fondoOrden} onPress={onCerrar}>
        <View style={styles.menuOrden}>
          <Text style={styles.menuTitulo}>Ordenar por</Text>
          {ORDENES.map((o) => (
            <Pressable
              key={o.id}
              onPress={() => onElegir(o.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: o.id === actual }}
              style={styles.opcionOrden}
            >
              <Text
                style={[
                  styles.opcionTexto,
                  o.id === actual && styles.opcionActiva,
                ]}
              >
                {o.id === actual ? "● " : "○ "}
                {o.etiqueta}
              </Text>
            </Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  alerta: { minHeight: MIN_TOUCH, justifyContent: "center" },
  lista: {
    width: "100%",
    maxWidth: 1100,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  encabezado: {
    gap: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  filaBusqueda: { flexDirection: "row", gap: spacing.sm },
  input: {
    flex: 1,
    height: MIN_TOUCH,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  botonFiltros: {
    minHeight: MIN_TOUCH,
    paddingHorizontal: spacing.lg,
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  botonFiltrosActivo: { borderColor: colors.primary },
  botonFiltrosTexto: {
    color: colors.text,
    fontFamily: fonts.button,
    fontSize: fontSizes.body,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: "rgba(7,153,245,0.15)",
    borderWidth: 1,
    borderColor: colors.primary,
  },
  chipTexto: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.bodySmall,
  },
  filaOrden: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  total: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
  },
  orden: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.bodySmall,
  },
  fila: { gap: spacing.md },
  celda: { flex: 1 },
  pie: { paddingVertical: spacing.xl, alignItems: "center" },
  fondoOrden: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    padding: spacing.xl,
  },
  menuOrden: {
    width: "100%",
    maxWidth: 360,
    alignSelf: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.xl,
    gap: spacing.xs,
  },
  menuTitulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.body + 2,
    marginBottom: spacing.sm,
  },
  opcionOrden: { minHeight: MIN_TOUCH, justifyContent: "center" },
  opcionTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  opcionActiva: { color: colors.primary },
});
