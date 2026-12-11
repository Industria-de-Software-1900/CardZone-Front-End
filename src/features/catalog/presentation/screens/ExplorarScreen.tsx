import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { TarjetaPublicacion } from "../../../../components/TarjetaPublicacion";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import {
  MarcoPrincipal,
  useIrAPestana,
} from "../../../../navigation/MarcoPrincipal";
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
  parametrosDesdeFiltros,
  FILTROS_VACIOS,
} from "../../domain/entities/FiltrosBusqueda";
import { categoriaDeTipo } from "../../domain/entities/OpcionesFiltro";
import type {
  SeccionPortada,
  TipoCategoria,
} from "../../domain/entities/Publicacion";
import { CarruselPublicaciones } from "../components/CarruselPublicaciones";
import { ModalMiPerfil } from "../components/ModalMiPerfil";
import { useDependenciasCatalogo } from "../DependenciasCatalogo";

type Props = NativeStackScreenProps<AuthStackParamList, "Explorar">;

type Pestana = "todo" | TipoCategoria;

const PESTANAS: readonly { id: Pestana; etiqueta: string; clave?: string }[] = [
  { id: "todo", etiqueta: "Todo" },
  { id: "carta", etiqueta: "Cartas", clave: "cartas" },
  { id: "videojuego", etiqueta: "Videojuegos", clave: "videojuegos" },
];

const TIPO_POR_CLAVE: Record<string, TipoCategoria> = {
  cartas: "carta",
  videojuegos: "videojuego",
};

/** Figma Explorar, Principal/Cartas y Principal/VideoJuegos. */
export function ExplorarScreen({ navigation }: Props) {
  const { obtenerPortada, obtenerOpcionesFiltro } = useDependenciasCatalogo();
  const ir = useIrAPestana();
  const [pestana, setPestana] = useState<Pestana>("todo");
  const [modalPerfil, setModalPerfil] = useState(false);

  const portada = useConsulta(
    useCallback(() => obtenerPortada.ejecutar(), [obtenerPortada]),
  );
  // Solo para traducir "Cartas"/"Videojuegos" al id de categoría en "Ver todo".
  const opciones = useConsulta(
    useCallback(
      () => obtenerOpcionesFiltro.ejecutar(),
      [obtenerOpcionesFiltro],
    ),
  );

  const abrir = useCallback(
    (id: string) => navigation.navigate("DetallePublicacion", { id }),
    [navigation],
  );

  const verTodo = (clave: string) => {
    const tipo = TIPO_POR_CLAVE[clave];
    const categoria =
      tipo && opciones.datos ? categoriaDeTipo(opciones.datos, tipo) : null;
    navigation.navigate(
      "Busqueda",
      parametrosDesdeFiltros({
        ...FILTROS_VACIOS,
        categoria,
        orden: tipo ? "relevancia" : "fecha",
      }),
    );
  };

  const secciones = portada.datos ?? [];
  const sinAnuncios =
    !portada.cargando &&
    !portada.error &&
    secciones.every((s) => s.publicaciones.length === 0);
  const claveActiva = PESTANAS.find((p) => p.id === pestana)?.clave;
  const seccionActiva = secciones.find((s) => s.clave === claveActiva);

  return (
    <MarcoPrincipal pestana="inicio" onPerfilWeb={() => setModalPerfil(true)}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.columna}>
          <View style={styles.pestanas} accessibilityRole="tablist">
            {PESTANAS.map((p) => {
              const activa = p.id === pestana;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => setPestana(p.id)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: activa }}
                  style={[styles.pestana, activa && styles.pestanaActiva]}
                >
                  <Text
                    style={[
                      styles.pestanaTexto,
                      activa && styles.pestanaTextoActiva,
                    ]}
                  >
                    {p.etiqueta}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {portada.error ? (
            <EstadoVacio
              icono="⚠️"
              titulo="No pudimos cargar la portada"
              mensaje={
                portada.error === "red"
                  ? "Revisa tu conexión e inténtalo de nuevo."
                  : "Inténtalo de nuevo en unos momentos."
              }
              accion={{
                texto: "Reintentar",
                onPress: () => void portada.recargar(),
              }}
            />
          ) : sinAnuncios ? (
            <EstadoVacio
              titulo="Aún no hay anuncios"
              mensaje="Sé el primero en publicar una carta o un videojuego."
              accion={{ texto: "Vender", onPress: () => ir("vender") }}
            />
          ) : pestana === "todo" ? (
            portada.cargando ? (
              ["Cartas", "Videojuegos", "Recientes"].map((t) => (
                <CarruselPublicaciones
                  key={t}
                  titulo={t}
                  cargando
                  onAbrir={abrir}
                />
              ))
            ) : (
              secciones.map((s) => (
                <CarruselPublicaciones
                  key={s.clave}
                  titulo={s.titulo}
                  publicaciones={s.publicaciones}
                  onAbrir={abrir}
                  onVerTodo={() => verTodo(s.clave)}
                />
              ))
            )
          ) : (
            <SeccionEnCuadricula
              cargando={portada.cargando}
              seccion={seccionActiva}
              onAbrir={abrir}
              onVerTodo={() => claveActiva && verTodo(claveActiva)}
            />
          )}
        </View>
      </ScrollView>

      <ModalMiPerfil
        visible={modalPerfil}
        onCerrar={() => setModalPerfil(false)}
      />
    </MarcoPrincipal>
  );
}

function SeccionEnCuadricula({
  cargando,
  seccion,
  onAbrir,
  onVerTodo,
}: {
  cargando: boolean;
  seccion: SeccionPortada | undefined;
  onAbrir: (id: string) => void;
  onVerTodo: () => void;
}) {
  if (cargando) {
    return (
      <CarruselPublicaciones titulo="Cargando" cargando onAbrir={onAbrir} />
    );
  }
  const items = seccion?.publicaciones ?? [];
  if (items.length === 0) {
    return <EstadoVacio titulo="Aún no hay anuncios en esta categoría" />;
  }
  const filas: (typeof items)[] = [];
  for (let i = 0; i < items.length; i += 2) filas.push(items.slice(i, i + 2));

  return (
    <View style={styles.cuadricula}>
      {filas.map((fila) => (
        <View key={fila[0]!.id} style={styles.filaCuadricula}>
          {fila.map((p) => (
            <TarjetaPublicacion key={p.id} publicacion={p} onPress={onAbrir} />
          ))}
          {fila.length === 1 ? <View style={styles.huecoCuadricula} /> : null}
        </View>
      ))}
      <Pressable
        onPress={onVerTodo}
        accessibilityRole="link"
        style={styles.botonVerTodo}
      >
        <Text style={styles.botonVerTodoTexto}>Ver todo</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: spacing.lg },
  columna: {
    width: "100%",
    maxWidth: 1100,
    alignSelf: "center",
    gap: spacing.xl,
  },
  pestanas: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  pestana: {
    paddingHorizontal: spacing.lg,
    minHeight: 36,
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pestanaActiva: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pestanaTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  pestanaTextoActiva: { color: colors.onPrimary },
  cuadricula: { gap: spacing.md, paddingHorizontal: spacing.lg },
  filaCuadricula: { flexDirection: "row", gap: spacing.md },
  huecoCuadricula: { flex: 1 },
  botonVerTodo: {
    minHeight: MIN_TOUCH,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  botonVerTodoTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
