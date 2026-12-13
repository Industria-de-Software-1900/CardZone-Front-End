import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Esqueleto } from "../../../../components/Esqueleto";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { EstrellasRating } from "../../../../components/EstrellasRating";
import { EtiquetaCondicion } from "../../../../components/EtiquetaCondicion";
import { InsigniaVerificado } from "../../../../components/InsigniaVerificado";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import {
  formatearLempiras,
  formatearPrecio,
} from "../../../../core/format/moneda";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import { ES_WEB, MarcoPrincipal } from "../../../../navigation/MarcoPrincipal";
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
import {
  accionesDisponibles,
  datosDeCategoria,
  esActiva,
  etiquetaCondicion,
  etiquetaEntrega,
  etiquetaEstado,
  etiquetaPago,
  type DetallePublicacion,
} from "../../domain/entities/Publicacion";
import { CarruselPublicaciones } from "../components/CarruselPublicaciones";
import { GaleriaFotos } from "../components/GaleriaFotos";
import { useDependenciasCatalogo } from "../DependenciasCatalogo";
import { useListaDeseos } from "../hooks/useListaDeseos";
import { mensajeDeFallo } from "../../../mensajes/domain/errors/MensajesFallo";
import { useDependenciasMensajes } from "../../../mensajes/presentation/DependenciasMensajes";
import { HacerOfertaModal } from "../../../ofertas/presentation/components/HacerOfertaModal";

type Props = NativeStackScreenProps<AuthStackParamList, "DetallePublicacion">;

/** Figma 03. Detalle. */
export function DetallePublicacionScreen({ navigation, route }: Props) {
  const { id } = route.params;
  const deps = useDependenciasCatalogo();
  const { estaAutenticado, usuario } = useAuthState();
  const { width } = useWindowDimensions();
  const dosColumnas = width >= 900;
  const [aviso, setAviso] = useState<string | null>(null);
  const [ofertando, setOfertando] = useState(false);
  const [abriendoChat, setAbriendoChat] = useState(false);
  const { abrirDeAnuncio } = useDependenciasMensajes();

  const detalle = useConsulta(
    useCallback(
      () => deps.obtenerDetalle.ejecutar(id),
      [deps.obtenerDetalle, id],
    ),
  );
  const similares = useConsulta(
    useCallback(
      () => deps.obtenerSimilares.ejecutar(id),
      [deps.obtenerSimilares, id],
    ),
  );
  const deseos = useListaDeseos(deps.listaDeseos, id);

  const volver = () =>
    navigation.canGoBack()
      ? navigation.goBack()
      : navigation.navigate("Explorar");
  const abrir = useCallback(
    (otro: string) => navigation.push("DetallePublicacion", { id: otro }),
    [navigation],
  );
  // Compra y trade llegan en otras HU: por ahora piden sesión y avisan.
  const accion = (nombre: string) => () => {
    if (!estaAutenticado) return navigation.navigate("Login");
    setAviso(`${nombre} estará disponible pronto.`);
  };
  const ofertar = () => {
    if (!estaAutenticado) return navigation.navigate("Login");
    setAviso(null);
    setOfertando(true);
  };
  const escribir = async () => {
    if (!estaAutenticado) return navigation.navigate("Login");
    if (abriendoChat) return;
    setAviso(null);
    setAbriendoChat(true);
    const r = await abrirDeAnuncio.ejecutar(id);
    setAbriendoChat(false);
    if (r.ok) navigation.navigate("Chat", { conversacionId: r.value.id });
    else setAviso(mensajeDeFallo(r.error));
  };
  const sesionExpirada = useCallback(() => {
    setOfertando(false);
    navigation.navigate("Login");
  }, [navigation]);
  const irAlChat = (conversacionId: string) => {
    setOfertando(false);
    navigation.navigate("Chat", { conversacionId });
  };

  const d = detalle.datos;

  return (
    <MarcoPrincipal>
      {!ES_WEB ? (
        <View style={styles.barraVolver}>
          <Pressable
            onPress={volver}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Volver"
          >
            <Text style={styles.volver}>‹ Volver</Text>
          </Pressable>
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.columna}>
          {detalle.cargando ? (
            <EsqueletoDetalle dosColumnas={dosColumnas} />
          ) : !d ? (
            <EstadoVacio
              icono={detalle.error === "no-encontrada" ? "🔎" : "⚠️"}
              titulo={
                detalle.error === "no-encontrada"
                  ? "Este anuncio ya no está disponible"
                  : "No pudimos cargar el anuncio"
              }
              accion={
                detalle.error === "no-encontrada"
                  ? {
                      texto: "Explorar anuncios",
                      onPress: () => navigation.navigate("Explorar"),
                    }
                  : {
                      texto: "Reintentar",
                      onPress: () => void detalle.recargar(),
                    }
              }
            />
          ) : (
            <View
              style={[styles.principal, dosColumnas && styles.principalAncho]}
            >
              <View style={dosColumnas ? styles.mitad : undefined}>
                <GaleriaFotos fotos={d.fotos} titulo={d.titulo} />
              </View>

              <View style={[styles.info, dosColumnas && styles.mitad]}>
                <View style={styles.filaTitulo}>
                  <Text style={styles.titulo} accessibilityRole="header">
                    {d.titulo}
                  </Text>
                  <Pressable
                    onPress={() => {
                      if (!estaAutenticado) return navigation.navigate("Login");
                      void deseos.alternar();
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: deseos.enLista }}
                    accessibilityLabel={
                      deseos.enLista
                        ? "Quitar de la lista de deseos"
                        : "Agregar a la lista de deseos"
                    }
                    style={styles.deseo}
                  >
                    <Text
                      style={[
                        styles.deseoIcono,
                        deseos.enLista && styles.deseoActivo,
                      ]}
                    >
                      {deseos.enLista ? "♥" : "♡"}
                    </Text>
                  </Pressable>
                </View>

                <Text style={styles.precio}>{formatearPrecio(d.precio)}</Text>
                <CondicionDetalle detalle={d} />
                {d.ciudad ? (
                  <Text style={styles.secundario}>📍 {d.ciudad}</Text>
                ) : null}

                <Acciones
                  detalle={d}
                  esPropia={usuario?.id === d.vendedor.id}
                  onComprar={() =>
                    estaAutenticado
                      ? navigation.navigate("Checkout", { publicacionId: d.id })
                      : navigation.navigate("Login")
                  }
                  onOfertar={ofertar}
                  onTrade={accion("Proponer un trade")}
                  onEscribir={() => void escribir()}
                />
                {d.precio !== null ? (
                  <HacerOfertaModal
                    visible={ofertando}
                    publicacionId={d.id}
                    titulo={d.titulo}
                    precioPublicado={d.precio}
                    onCerrar={() => setOfertando(false)}
                    onIrAlChat={irAlChat}
                    onSesionExpirada={sesionExpirada}
                  />
                ) : null}
                {aviso ? (
                  <Text style={styles.aviso} accessibilityLiveRegion="polite">
                    {aviso}
                  </Text>
                ) : null}

                <Bloque titulo="Detalles">
                  {datosDeCategoria(d).map(([k, v]) => (
                    <View key={k} style={styles.filaDato}>
                      <Text style={styles.datoClave}>{k}</Text>
                      <Text style={styles.datoValor}>{v}</Text>
                    </View>
                  ))}
                </Bloque>

                {d.descripcion ? (
                  <Bloque titulo="Descripción">
                    <Text style={styles.parrafo}>{d.descripcion}</Text>
                  </Bloque>
                ) : null}

                <Bloque titulo="Entrega">
                  {d.tipoEntrega.map((t) => (
                    <Text key={t} style={styles.parrafo}>
                      • {etiquetaEntrega(t)}
                      {t === "Encomienda" && d.costoEnvio > 0
                        ? ` (envío ${formatearLempiras(d.costoEnvio)})`
                        : ""}
                    </Text>
                  ))}
                </Bloque>

                <Bloque titulo="Pagos aceptados">
                  <View style={styles.chips}>
                    {d.metodosPago.map((m) => (
                      <Text key={m} style={styles.chip}>
                        {etiquetaPago(m)}
                      </Text>
                    ))}
                  </View>
                </Bloque>

                <TarjetaVendedor
                  vendedor={d.vendedor}
                  onVerPerfil={() =>
                    navigation.navigate("PerfilPublico", {
                      vendedorId: d.vendedor.id,
                    })
                  }
                />
              </View>
            </View>
          )}

          {d && (similares.cargando || (similares.datos?.length ?? 0) > 0) ? (
            <View style={styles.similares}>
              <CarruselPublicaciones
                titulo="Productos similares"
                cargando={similares.cargando}
                publicaciones={similares.datos ?? []}
                onAbrir={abrir}
              />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </MarcoPrincipal>
  );
}

/** Condición con la escala única; si hay reporte auténtico, insignia y la declarada en pequeño. */
function CondicionDetalle({ detalle: d }: { detalle: DetallePublicacion }) {
  const etiqueta = etiquetaCondicion(d);
  return (
    <View style={styles.condicion}>
      {etiqueta.verificada ? <InsigniaVerificado /> : null}
      <View style={styles.condicionFila}>
        <EtiquetaCondicion
          codigo={etiqueta.codigo}
          verificada={etiqueta.verificada}
          tamano="md"
        />
        <Text style={styles.secundario}>
          {etiqueta.verificada ? "Condición verificada" : "Condición declarada"}
        </Text>
      </View>
      {etiqueta.declarada ? (
        <Text style={styles.condicionDeclarada}>
          Declarada por el vendedor: {etiqueta.declarada}
        </Text>
      ) : null}
    </View>
  );
}

function Acciones({
  detalle: d,
  esPropia,
  onComprar,
  onOfertar,
  onTrade,
  onEscribir,
}: {
  detalle: DetallePublicacion;
  esPropia: boolean;
  onComprar: () => void;
  onOfertar: () => void;
  onTrade: () => void;
  onEscribir: () => void;
}) {
  if (esPropia) {
    return <Text style={styles.secundario}>Este es su anuncio.</Text>;
  }
  const acciones = accionesDisponibles(d.modalidad, d.estado);
  return (
    <View style={styles.acciones}>
      {!esActiva(d.estado) ? (
        <Text style={styles.aviso} accessibilityLiveRegion="polite">
          Este anuncio está {etiquetaEstado(d.estado)}; por ahora no se puede
          comprar ni ofertar.
        </Text>
      ) : null}
      {acciones.comprar ? (
        <PrimaryButton title="Comprar" onPress={onComprar} />
      ) : null}
      {acciones.hacerOferta ? (
        <BotonSecundario texto="Hacer oferta" onPress={onOfertar} />
      ) : null}
      {acciones.proponerTrade ? (
        <BotonSecundario texto="Proponer trade" onPress={onTrade} />
      ) : null}
      {acciones.escribirVendedor ? (
        <BotonSecundario texto="Escribir al vendedor" onPress={onEscribir} />
      ) : null}
    </View>
  );
}

function TarjetaVendedor({
  vendedor: v,
  onVerPerfil,
}: {
  vendedor: DetallePublicacion["vendedor"];
  onVerPerfil: () => void;
}) {
  return (
    <View style={styles.vendedor}>
      {v.fotoUrl ? (
        <Image source={{ uri: v.fotoUrl }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.avatarVacio]}>
          <Text style={styles.iniciales}>
            {v.nombreUsuario.slice(0, 2).toUpperCase()}
          </Text>
        </View>
      )}
      <View style={styles.vendedorInfo}>
        <Text style={styles.vendedorNombre}>{v.nombreUsuario}</Text>
        {v.calificacion !== null ? (
          <EstrellasRating valor={v.calificacion} tamano={14} />
        ) : (
          <Text style={styles.secundario}>Sin calificaciones</Text>
        )}
        <Text style={styles.secundario}>
          {v.ventasCompletadas} {v.ventasCompletadas === 1 ? "venta" : "ventas"}
        </Text>
      </View>
      <Pressable
        onPress={onVerPerfil}
        accessibilityRole="link"
        accessibilityLabel={`Ver perfil de ${v.nombreUsuario}`}
        style={styles.enlaceArea}
      >
        <Text style={styles.enlace}>Ver perfil ›</Text>
      </Pressable>
    </View>
  );
}

function Bloque({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.bloque}>
      <Text style={styles.bloqueTitulo}>{titulo}</Text>
      {children}
    </View>
  );
}

function BotonSecundario({
  texto,
  onPress,
}: {
  texto: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.botonSecundario,
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text style={styles.botonSecundarioTexto}>{texto}</Text>
    </Pressable>
  );
}

function EsqueletoDetalle({ dosColumnas }: { dosColumnas: boolean }) {
  return (
    <View style={[styles.principal, dosColumnas && styles.principalAncho]}>
      <View style={dosColumnas ? styles.mitad : undefined}>
        <Esqueleto estilo={{ aspectRatio: 1 }} />
      </View>
      <View style={[styles.info, dosColumnas && styles.mitad]}>
        <Esqueleto alto={28} ancho="80%" />
        <Esqueleto alto={24} ancho="40%" />
        <Esqueleto alto={20} ancho="55%" />
        <Esqueleto alto={MIN_TOUCH} />
        <Esqueleto alto={120} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  barraVolver: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  volver: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.body,
  },
  scroll: { paddingVertical: spacing.lg, paddingBottom: spacing.xxl },
  columna: {
    width: "100%",
    maxWidth: 1100,
    alignSelf: "center",
    gap: spacing.xxl,
  },
  principal: { gap: spacing.xl, paddingHorizontal: spacing.lg },
  principalAncho: { flexDirection: "row", alignItems: "flex-start" },
  mitad: { flex: 1 },
  info: { gap: spacing.md },
  filaTitulo: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  titulo: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2 + 2,
  },
  deseo: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  deseoIcono: { color: colors.textSecondary, fontSize: fontSizes.icon },
  deseoActivo: { color: colors.error },
  precio: {
    color: colors.primary,
    fontFamily: fonts.price,
    fontSize: fontSizes.priceLarge,
  },
  condicion: { gap: spacing.sm },
  condicionFila: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  condicionDeclarada: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 11,
  },
  secundario: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.bodySmall,
  },
  acciones: { gap: spacing.sm, marginTop: spacing.sm },
  aviso: {
    color: colors.condition,
    fontFamily: fonts.label,
    fontSize: fontSizes.bodySmall,
  },
  bloque: {
    gap: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  bloqueTitulo: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body + 1,
  },
  filaDato: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  datoClave: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  datoValor: {
    flexShrink: 1,
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
    textAlign: "right",
  },
  parrafo: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    lineHeight: 21,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.bodySmall,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  vendedor: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.sm,
  },
  avatar: {
    width: sizes.avatar,
    height: sizes.avatar,
    borderRadius: radius.pill,
  },
  avatarVacio: {
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  iniciales: { color: colors.text, fontFamily: fonts.button },
  vendedorInfo: { flex: 1 },
  vendedorNombre: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  enlaceArea: {
    minHeight: MIN_TOUCH,
    minWidth: MIN_TOUCH,
    justifyContent: "center",
  },
  enlace: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.bodySmall,
  },
  botonSecundario: {
    minHeight: MIN_TOUCH,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  botonSecundarioTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  similares: { gap: spacing.md },
});
