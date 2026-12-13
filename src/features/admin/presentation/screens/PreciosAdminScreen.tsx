import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ConfirmarModal } from "../../../../components/ConfirmarModal";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { TextField } from "../../../../components/TextField";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import { formatearLempiras } from "../../../../core/format/moneda";
import { esAdministrador } from "../../../../core/verificacion/estadoVerificacion";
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
  formatearFecha,
  nombrePrecio,
  type PrecioConfigurable,
  proximoCambio,
} from "../../domain/Precio";
import { useDependenciasAdmin } from "../DependenciasAdmin";
import { usePreciosAdmin } from "../hooks/usePreciosAdmin";

type Props = NativeStackScreenProps<AuthStackParamList, "PreciosAdmin">;

/** Precios de destacados y planes (HU-15.5, solo administradores). */
export function PreciosAdminScreen({ navigation }: Props) {
  const { usuario, estaAutenticado } = useAuthState();

  useEffect(() => {
    if (!estaAutenticado) navigation.replace("Login");
  }, [estaAutenticado, navigation]);

  return (
    <MarcoPrincipal pestana="perfil">
      {esAdministrador(usuario?.roles) ? (
        <Precios />
      ) : (
        <SinPermiso onVolver={() => navigation.navigate("Perfil")} />
      )}
    </MarcoPrincipal>
  );
}

function SinPermiso({ onVolver }: { onVolver: () => void }) {
  return (
    <EstadoVacio
      icono="🔒"
      titulo="Solo para administradores"
      mensaje="Esta sección requiere el rol Administrador."
      accion={{ texto: "Volver", onPress: onVolver }}
    />
  );
}

function Precios() {
  const vm = usePreciosAdmin(useDependenciasAdmin());

  if (vm.cargando)
    return (
      <ActivityIndicator
        style={styles.cargando}
        color={colors.primary}
        accessibilityLabel="Cargando precios"
      />
    );
  if (vm.mensajeError)
    return (
      <EstadoVacio
        icono={vm.sinPermiso ? "🔒" : "⚠️"}
        titulo="No se pudieron cargar los precios"
        mensaje={vm.mensajeError}
        accion={
          vm.sinPermiso
            ? undefined
            : { texto: "Reintentar", onPress: vm.recargar }
        }
      />
    );

  const anterior = vm.form?.precio.vigente?.monto;
  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <Text style={styles.titulo} accessibilityRole="header">
        Precios
      </Text>
      <Text style={styles.secundario}>
        Destacados y planes. Cada cambio queda en el historial.
      </Text>
      {vm.aviso ? (
        <Text style={styles.aviso} accessibilityRole="alert">
          {vm.aviso}
        </Text>
      ) : null}

      <View style={styles.tabla} accessibilityRole="list">
        <View style={[styles.fila, styles.encabezado]}>
          <Text style={[styles.celdaNombre, styles.textoEncabezado]}>
            Precio
          </Text>
          <Text style={[styles.celdaMonto, styles.textoEncabezado]}>
            Vigente
          </Text>
          <Text style={[styles.celdaFecha, styles.textoEncabezado]}>Desde</Text>
          <View style={styles.celdaAccion} />
        </View>
        {vm.precios.length === 0 ? (
          <Text style={[styles.secundario, styles.vacio]}>
            No hay precios configurados.
          </Text>
        ) : (
          vm.precios.map((p) => (
            <FilaPrecio
              key={p.clave}
              precio={p}
              abierto={vm.historialAbierto(p.clave)}
              onEditar={() => vm.editar(p)}
              onHistorial={() => vm.alternarHistorial(p.clave)}
              autor={vm.autor}
            />
          ))
        )}
      </View>

      <Modal
        visible={vm.form !== null && vm.porConfirmar === null}
        transparent
        animationType="fade"
        onRequestClose={vm.cerrar}
      >
        <View style={styles.fondo}>
          <View style={styles.dialogo}>
            <Text style={styles.subtitulo} accessibilityRole="header">
              Editar {vm.form ? nombrePrecio(vm.form.precio.clave) : ""}
            </Text>
            <Text style={styles.secundario}>
              Vigente:{" "}
              {anterior !== undefined
                ? formatearLempiras(anterior)
                : "sin precio"}
            </Text>
            <TextField
              label="Monto"
              prefix="L"
              keyboardType="decimal-pad"
              value={vm.form?.monto ?? ""}
              onChangeText={(t) => vm.cambiar("monto", t)}
              error={vm.errores.monto}
            />
            <TextField
              label="Vigente desde"
              hint="AAAA-MM-DD. Hoy aplica al instante; una fecha futura lo programa."
              value={vm.form?.fecha ?? ""}
              onChangeText={(t) => vm.cambiar("fecha", t)}
              error={vm.errores.fecha}
              autoCapitalize="none"
            />
            {vm.errorGuardar ? (
              <Text style={styles.error} accessibilityRole="alert">
                {vm.errorGuardar}
              </Text>
            ) : null}
            <View style={styles.acciones}>
              <Pressable
                style={styles.botonSecundario}
                onPress={vm.cerrar}
                accessibilityRole="button"
              >
                <Text style={styles.textoSecundario}>Cancelar</Text>
              </Pressable>
              <View style={styles.flex}>
                <PrimaryButton
                  title="Guardar"
                  onPress={vm.revisar}
                  loading={vm.guardando}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmarModal
        visible={vm.porConfirmar !== null}
        tono="exito"
        titulo="Confirmar cambio de precio"
        mensaje={
          vm.porConfirmar
            ? `${nombrePrecio(vm.porConfirmar.clave)}\nAnterior: ${
                anterior !== undefined
                  ? formatearLempiras(anterior)
                  : "sin precio"
              }\nNuevo: ${formatearLempiras(vm.porConfirmar.monto)}\nAplica: ${
                vm.porConfirmar.vigenteDesde
                  ? `desde ${formatearFecha(vm.porConfirmar.vigenteDesde)}`
                  : "de inmediato"
              }`
            : ""
        }
        textoConfirmar="Guardar precio"
        onConfirmar={() => void vm.confirmar()}
        onCancelar={vm.cancelarConfirmacion}
      />
    </ScrollView>
  );
}

function FilaPrecio({
  precio: p,
  abierto,
  onEditar,
  onHistorial,
  autor,
}: {
  precio: PrecioConfigurable;
  abierto: boolean;
  onEditar: () => void;
  onHistorial: () => void;
  autor: (id: string | null) => string;
}) {
  const proximo = proximoCambio(p);
  const nombre = nombrePrecio(p.clave);
  return (
    <View style={styles.item}>
      <View style={styles.fila}>
        <View style={styles.celdaNombre}>
          <Text style={styles.texto}>{nombre}</Text>
          {proximo ? (
            <Text style={styles.programado}>
              Cambia a {formatearLempiras(proximo.monto)} el{" "}
              {formatearFecha(proximo.vigenteDesde)}
            </Text>
          ) : null}
        </View>
        <Text style={[styles.celdaMonto, styles.monto]}>
          {formatearLempiras(p.vigente?.monto ?? 0)}
        </Text>
        <Text style={[styles.celdaFecha, styles.secundario]}>
          {p.vigente ? formatearFecha(p.vigente.vigenteDesde) : "—"}
        </Text>
        <Pressable
          style={styles.celdaAccion}
          onPress={onEditar}
          accessibilityRole="button"
          accessibilityLabel={`Editar ${nombre}`}
        >
          <Text style={styles.enlace}>Editar</Text>
        </Pressable>
      </View>

      <Pressable
        onPress={onHistorial}
        accessibilityRole="button"
        accessibilityState={{ expanded: abierto }}
        accessibilityLabel={`Historial de ${nombre}`}
        style={styles.botonHistorial}
      >
        <Text style={styles.enlace}>
          {abierto ? "▾" : "▸"} Historial ({p.historial.length})
        </Text>
      </Pressable>
      {abierto
        ? p.historial.map((r, i) => (
            <View key={i} style={styles.registro}>
              <Text style={styles.texto}>
                {formatearLempiras(r.monto)} · desde{" "}
                {formatearFecha(r.vigenteDesde)}
              </Text>
              <Text style={styles.secundario}>
                {r.estado} · {autor(r.creadoPor)}
              </Text>
            </View>
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cargando: { marginTop: spacing.xxl },
  contenido: {
    width: "100%",
    maxWidth: 820,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  titulo: { color: colors.text, fontFamily: fonts.h1, fontSize: fontSizes.h1 },
  subtitulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  texto: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
  },
  secundario: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
  },
  aviso: { color: colors.success, fontFamily: fonts.semibold },
  error: { color: colors.error, fontFamily: fonts.body },
  tabla: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  encabezado: {
    backgroundColor: colors.background,
    paddingVertical: spacing.sm,
  },
  textoEncabezado: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.small,
  },
  item: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: spacing.sm,
  },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  celdaNombre: { flex: 2 },
  celdaMonto: { flex: 1.2, textAlign: "right" },
  celdaFecha: { flex: 1.2, textAlign: "right" },
  celdaAccion: {
    width: 64,
    minHeight: MIN_TOUCH,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  monto: { color: colors.primary, fontFamily: fonts.bold },
  programado: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    fontStyle: "italic",
  },
  enlace: {
    color: colors.primary,
    fontFamily: fonts.semibold,
    fontSize: fontSizes.small,
  },
  botonHistorial: {
    paddingHorizontal: spacing.md,
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  registro: {
    marginHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    paddingLeft: spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.border,
  },
  vacio: { padding: spacing.lg },
  fondo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    padding: spacing.lg,
  },
  dialogo: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.xl,
    gap: spacing.md,
  },
  acciones: { flexDirection: "row", gap: spacing.sm, alignItems: "center" },
  flex: { flex: 1 },
  botonSecundario: {
    minHeight: MIN_TOUCH,
    paddingHorizontal: spacing.lg,
    justifyContent: "center",
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textoSecundario: { color: colors.text, fontFamily: fonts.semibold },
});
