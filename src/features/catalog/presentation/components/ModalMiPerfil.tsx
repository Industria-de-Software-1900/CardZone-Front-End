import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import type { AuthStackParamList } from "../../../../navigation/types";
import {
  colors,
  fontSizes,
  fonts,
  radius,
  spacing,
} from "../../../../theme/tokens";

/** Modal de Mi Perfil (web): datos de la sesión y Cerrar sesión. */
export function ModalMiPerfil({
  visible,
  onCerrar,
}: {
  visible: boolean;
  onCerrar: () => void;
}) {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { usuario, cerrarSesion } = useAuthState();
  const [cerrandoSesion, setCerrandoSesion] = useState(false);

  const cerrar = async () => {
    setCerrandoSesion(true);
    try {
      await cerrarSesion();
      onCerrar();
      navigation.replace("Login");
    } finally {
      setCerrandoSesion(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => onCerrar()}
    >
      <Pressable style={styles.modalFondo} onPress={() => onCerrar()}>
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
                onCerrar();
                navigation.navigate("Perfil");
              }}
              style={styles.botonVerPerfil}
            >
              <Text style={styles.botonVerPerfilTexto}>
                Ver detalle de perfil
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                onCerrar();
                navigation.navigate("PanelVendedor");
              }}
              accessibilityRole="button"
              accessibilityLabel="Mi panel de vendedor"
              style={styles.botonVerPerfil}
            >
              <Text style={styles.botonVerPerfilTexto}>Mi panel</Text>
            </Pressable>
            <PrimaryButton
              title="Cerrar sesión"
              loadingLabel="Cerrando sesión"
              loading={cerrandoSesion}
              onPress={cerrar}
            />
            <Pressable
              onPress={() => onCerrar()}
              style={styles.botonCerrarModal}
            >
              <Text style={styles.botonCerrarModalTexto}>Cancelar</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
