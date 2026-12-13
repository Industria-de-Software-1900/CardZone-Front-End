import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { Esqueleto } from "../../../../components/Esqueleto";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { formatearFecha } from "../../../../core/format/fecha";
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
import { mensajeDeFallo } from "../../domain/errors/MensajesFallo";
import { useDependenciasMensajes } from "../DependenciasMensajes";
import { useUsuariosBloqueados } from "../hooks/useUsuariosBloqueados";

type Props = NativeStackScreenProps<AuthStackParamList, "UsuariosBloqueados">;

/** Usuarios bloqueados (HU-07.3): quien bloqueó no puede escribirle ni recibir sus mensajes. */
export function UsuariosBloqueadosScreen({ navigation }: Props) {
  const vm = useUsuariosBloqueados(useDependenciasMensajes());

  return (
    <MarcoPrincipal pestana="perfil">
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.columna}>
          <Text style={styles.titulo} accessibilityRole="header">
            Usuarios bloqueados
          </Text>
          {vm.cargando ? (
            <View
              style={styles.lista}
              accessibilityRole="progressbar"
              accessibilityLabel="Cargando usuarios bloqueados"
            >
              <Esqueleto alto={72} />
              <Esqueleto alto={72} />
            </View>
          ) : vm.error ? (
            <EstadoVacio
              icono="⚠️"
              titulo={mensajeDeFallo(vm.error)}
              accion={{ texto: "Reintentar", onPress: vm.recargar }}
            />
          ) : vm.items.length === 0 ? (
            <EstadoVacio
              icono="✓"
              titulo="No tiene usuarios bloqueados"
              mensaje="Puede bloquear a una persona desde su conversación."
              accion={{
                texto: "Ir a mensajes",
                onPress: () => navigation.navigate("Conversaciones"),
              }}
            />
          ) : (
            <View style={styles.lista}>
              {vm.items.map((u) => (
                <View key={u.id} style={styles.tarjeta}>
                  <View style={styles.datos}>
                    <Text style={styles.nombre}>{u.nombre}</Text>
                    {u.bloqueadoEn ? (
                      <Text style={styles.fecha}>
                        Bloqueado el {formatearFecha(u.bloqueadoEn)}
                      </Text>
                    ) : null}
                    <ErrorMessage message={vm.errores[u.id]} />
                  </View>
                  <Pressable
                    onPress={() => void vm.desbloquear(u.id)}
                    disabled={vm.procesando[u.id] === true}
                    accessibilityRole="button"
                    accessibilityLabel={`Desbloquear a ${u.nombre}`}
                    accessibilityState={{
                      disabled: vm.procesando[u.id] === true,
                      busy: vm.procesando[u.id] === true,
                    }}
                    style={[
                      styles.boton,
                      vm.procesando[u.id] === true && styles.inactivo,
                    ]}
                  >
                    <Text style={styles.botonTexto}>Desbloquear</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </MarcoPrincipal>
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
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  datos: { flex: 1, gap: spacing.xs },
  nombre: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  fecha: {
    color: colors.textSecondary,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
  boton: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  inactivo: { opacity: 0.5 },
  botonTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
