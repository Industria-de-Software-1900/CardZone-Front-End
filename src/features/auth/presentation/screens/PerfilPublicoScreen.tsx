import React, { useMemo } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { EstrellasRating } from "../../../../components/EstrellasRating";
import {
  DatosPerfilCompleto,
  VENDEDOR_PUBLICO_MOCK,
} from "../../domain/entities/PerfilUsuario";

interface PerfilPublicoScreenProps {
  vendedor?: DatosPerfilCompleto;
  onVolver?: () => void;
  onAbrirAnuncio?: (publicacionId: string) => void;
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

export function PerfilPublicoScreen({
  vendedor = VENDEDOR_PUBLICO_MOCK,
  onVolver,
  onAbrirAnuncio,
}: PerfilPublicoScreenProps) {
  const iniciales = useMemo(
    () => vendedor.iniciales || obtenerIniciales(vendedor.nombreCompleto),
    [vendedor.iniciales, vendedor.nombreCompleto],
  );

  const anunciosActivos = useMemo(
    () =>
      vendedor.publicaciones.filter((p) => (p.estado ?? "Activo") === "Activo"),
    [vendedor.publicaciones],
  );

  return (
    <ScrollView
      style={styles.pantalla}
      contentContainerStyle={styles.contenedor}
      showsVerticalScrollIndicator={false}
    >
      {onVolver && (
        <Pressable style={styles.botonVolver} onPress={onVolver}>
          <Text style={styles.textoVolver}>← Volver al anuncio</Text>
        </Pressable>
      )}

      <View style={styles.cabecera}>
        {vendedor.avatarUrl ? (
          <Image
            source={{ uri: vendedor.avatarUrl }}
            style={styles.avatarImagen}
            accessibilityLabel={`Foto de ${vendedor.nombreCompleto}`}
          />
        ) : (
          <View
            style={styles.avatarGenerico}
            accessibilityLabel="Avatar genérico de perfil"
          >
            <Text style={styles.avatarTexto}>{iniciales}</Text>
          </View>
        )}

        <View style={styles.infoVendedor}>
          <Text style={styles.nombreVendedor}>{vendedor.nombreCompleto}</Text>
          <Text style={styles.metaDato}>Ciudad: {vendedor.ciudad}</Text>
          <Text style={styles.metaDato}>
            Registro: {vendedor.fechaRegistro}
          </Text>
        </View>

        <View style={styles.cajaCalificacion}>
          <Text style={styles.etiquetaCalif}>Calificación</Text>
          <Text style={styles.numeroCalif}>
            {vendedor.reputacion.toFixed(1)}
          </Text>
          <EstrellasRating valor={vendedor.reputacion} tamano={13} />
        </View>
      </View>

      {vendedor.descripcion ? (
        <View style={styles.panel}>
          <Text style={styles.tituloSeccion}>Descripción</Text>
          <Text style={styles.descripcionTexto}>{vendedor.descripcion}</Text>
        </View>
      ) : null}

      <View style={styles.panel}>
        <Text style={styles.tituloSeccion}>
          Anuncios activos ({anunciosActivos.length})
        </Text>

        {anunciosActivos.length === 0 ? (
          <Text style={styles.vacioTexto}>
            No hay anuncios activos disponibles.
          </Text>
        ) : (
          <View style={styles.gridAnuncios}>
            {anunciosActivos.map((anuncio) => (
              <Pressable
                key={anuncio.id}
                style={styles.cardAnuncio}
                onPress={() => onAbrirAnuncio?.(anuncio.id)}
              >
                <Image
                  source={{ uri: anuncio.imagenUrl }}
                  style={styles.imagenCarta}
                  resizeMode="cover"
                />
                <Text style={styles.tituloCarta} numberOfLines={1}>
                  {anuncio.titulo}
                </Text>
                <Text style={styles.precioCarta}>
                  {formatearLempiras(anuncio.precioLps)}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <View style={styles.panel}>
        <Text style={styles.tituloSeccion}>
          Reseñas ({vendedor.resenas.length})
        </Text>
        <View style={styles.listaResenas}>
          {vendedor.resenas.map((resena) => (
            <View key={resena.id} style={styles.itemResena}>
              <Text style={styles.autorResena}>{resena.autor}</Text>
              <EstrellasRating valor={resena.estrellas} tamano={16} />
              <View style={styles.cajaComentario}>
                <Text style={styles.textoComentario}>{resena.comentario}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: "#080A0D",
  },
  contenedor: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 36,
    gap: 18,
  },
  botonVolver: {
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: "#11151C",
  },
  textoVolver: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 12,
    color: "#0799F5",
  },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#11151C",
    borderRadius: 20,
    padding: 14,
    gap: 12,
  },
  avatarImagen: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#1B2230",
  },
  avatarGenerico: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#0799F5",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarTexto: {
    fontFamily: "Orbitron_700Bold",
    fontSize: 20,
    color: "#FFFFFF",
  },
  infoVendedor: {
    flex: 1,
    gap: 2,
  },
  nombreVendedor: {
    fontFamily: "Orbitron_700Bold",
    fontSize: 16,
    color: "#FFFFFF",
  },
  metaDato: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 12,
    color: "#B4BCC8",
  },
  cajaCalificacion: {
    backgroundColor: "#080A0D",
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: "center",
  },
  etiquetaCalif: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 10,
    color: "#B4BCC8",
  },
  numeroCalif: {
    fontFamily: "Orbitron_700Bold",
    fontSize: 18,
    color: "#1B8E4B",
  },
  panel: {
    backgroundColor: "#11151C",
    borderRadius: 22,
    padding: 16,
    gap: 12,
  },
  tituloSeccion: {
    fontFamily: "Montserrat_700Bold",
    fontSize: 15,
    color: "#FFFFFF",
  },
  descripcionTexto: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 13,
    lineHeight: 19,
    color: "#CBD2DC",
  },
  vacioTexto: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 13,
    color: "#8E96A4",
  },
  gridAnuncios: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  cardAnuncio: {
    width: "47%",
  },
  imagenCarta: {
    width: "100%",
    aspectRatio: 0.72,
    borderRadius: 10,
    backgroundColor: "#080A0D",
    marginBottom: 8,
  },
  tituloCarta: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 13,
    color: "#FFFFFF",
  },
  precioCarta: {
    fontFamily: "Orbitron_700Bold",
    fontSize: 13,
    color: "#0799F5",
    marginTop: 2,
  },
  listaResenas: {
    gap: 14,
  },
  itemResena: {
    gap: 4,
  },
  autorResena: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 13,
    color: "#CBD2DC",
  },
  cajaComentario: {
    backgroundColor: "#080A0D",
    borderRadius: 12,
    padding: 12,
  },
  textoComentario: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 12,
    lineHeight: 17,
    color: "#C4CCD8",
  },
});
