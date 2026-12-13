import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { Esqueleto } from "../../../../components/Esqueleto";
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
  CANALES,
  type PreferenciaNotificacion,
} from "../../domain/entities/Notificacion";
import { mensajeDeFallo } from "../../domain/errors/NotificacionesFallo";
import { useDependenciasNotificaciones } from "../DependenciasNotificaciones";
import { usePreferenciasNotificacion } from "../hooks/usePreferenciasNotificacion";

type Props = NativeStackScreenProps<
  AuthStackParamList,
  "PreferenciasNotificacion"
>;

/** Preferencias de avisos: qué canales usar por tipo; los obligatorios (pagos, seguridad) no se pueden apagar. */
export function PreferenciasNotificacionScreen({ navigation }: Props) {
  const casos = useDependenciasNotificaciones();
  const vm = usePreferenciasNotificacion(casos);

  useEffect(() => {
    if (vm.sesionExpirada) navigation.replace("Login");
  }, [vm.sesionExpirada, navigation]);

  return (
    <MarcoPrincipal pestana="perfil">
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.columna}>
          <Text style={styles.titulo} accessibilityRole="header">
            Preferencias de avisos
          </Text>
          <ErrorMessage message={vm.errorGuardar} />
          {vm.cargando ? (
            <View
              style={styles.lista}
              accessibilityRole="progressbar"
              accessibilityLabel="Cargando sus preferencias"
            >
              <Esqueleto alto={120} />
              <Esqueleto alto={120} />
            </View>
          ) : vm.error ? (
            <EstadoVacio
              icono="⚠️"
              titulo={mensajeDeFallo(vm.error)}
              accion={{ texto: "Reintentar", onPress: vm.recargar }}
            />
          ) : (
            <View style={styles.lista}>
              {vm.preferencias.map((p) => (
                <FilaPreferencia
                  key={p.tipo}
                  preferencia={p}
                  bloqueado={vm.guardando}
                  onCambiar={vm.cambiar}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </MarcoPrincipal>
  );
}

function FilaPreferencia({
  preferencia: p,
  bloqueado,
  onCambiar,
}: {
  preferencia: PreferenciaNotificacion;
  bloqueado: boolean;
  onCambiar: (
    tipo: string,
    canal: "app" | "correo" | "push",
    valor: boolean,
  ) => void;
}) {
  return (
    <View style={styles.tarjeta}>
      <Text style={styles.nombre}>{p.descripcion}</Text>
      {p.obligatoria ? (
        <Text style={styles.nota}>Obligatorio: no se puede desactivar.</Text>
      ) : null}
      <View style={styles.canales}>
        {CANALES.map((canal) => {
          const activo = p[canal.id];
          const inactivo = p.obligatoria || bloqueado;
          return (
            <Pressable
              key={canal.id}
              onPress={() => onCambiar(p.tipo, canal.id, !activo)}
              disabled={inactivo}
              accessibilityRole="switch"
              accessibilityLabel={`${canal.etiqueta}: ${p.descripcion}`}
              accessibilityState={{ checked: activo, disabled: inactivo }}
              style={[
                styles.canal,
                activo && styles.canalActivo,
                inactivo && styles.inactivo,
              ]}
            >
              <Text
                style={[styles.canalTexto, activo && styles.canalTextoActivo]}
              >
                {activo ? "✓ " : ""}
                {canal.etiqueta}
              </Text>
            </Pressable>
          );
        })}
        {bloqueado ? (
          <ActivityIndicator
            color={colors.primary}
            accessibilityLabel="Guardando"
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: spacing.lg, paddingBottom: spacing.xxl },
  columna: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  lista: { gap: spacing.md },
  tarjeta: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  nombre: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  nota: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
  canales: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
  canal: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  canalActivo: { borderColor: colors.primary },
  inactivo: { opacity: 0.6 },
  canalTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  canalTextoActivo: { color: colors.primary },
});
