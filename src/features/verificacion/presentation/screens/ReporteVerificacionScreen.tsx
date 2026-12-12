import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { EstadoVacio } from "../../../../components/EstadoVacio";
import { Esqueleto } from "../../../../components/Esqueleto";
import { EtiquetaCondicion } from "../../../../components/EtiquetaCondicion";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { SelectorCondicion } from "../../../../components/SelectorCondicion";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import { esVerificador } from "../../../../core/verificacion/estadoVerificacion";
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
import { GaleriaFotos } from "../../../catalog/presentation/components/GaleriaFotos";
import { OBSERVACIONES_MAXIMO } from "../../domain/entities/SolicitudVerificacion";
import { SinRolVerificador } from "../components/AccesoVerificador";
import { useDependenciasVerificacion } from "../DependenciasVerificacion";
import { useReporteVerificacion } from "../hooks/useReporteVerificacion";

type Props = NativeStackScreenProps<AuthStackParamList, "ReporteVerificacion">;

/** Fotos del artículo, formulario del reporte y Enviar (solo rol Verificador). */
export function ReporteVerificacionScreen({ navigation, route }: Props) {
  const { usuario } = useAuthState();
  const volverACola = () =>
    navigation.canGoBack()
      ? navigation.goBack()
      : navigation.replace("PanelVerificador");

  return (
    <MarcoPrincipal pestana="perfil">
      {esVerificador(usuario?.roles) ? (
        <Formulario id={route.params.id} onVolver={volverACola} />
      ) : (
        <SinRolVerificador onVolver={() => navigation.navigate("Perfil")} />
      )}
    </MarcoPrincipal>
  );
}

function Formulario({ id, onVolver }: { id: string; onVolver: () => void }) {
  const deps = useDependenciasVerificacion();
  const vm = useReporteVerificacion(deps, id);

  if (vm.enviado) {
    return (
      <EstadoVacio
        icono="✅"
        titulo="Reporte enviado"
        mensaje="El vendedor verá el resultado en su anuncio."
        accion={{ texto: "Volver a la cola", onPress: onVolver }}
      />
    );
  }
  if (vm.cargando) {
    return (
      <View style={styles.columna}>
        <Esqueleto alto={280} />
        <Esqueleto alto={160} />
      </View>
    );
  }
  if (!vm.solicitud) {
    return (
      <EstadoVacio
        icono="⚠️"
        titulo="No pudimos cargar la solicitud"
        mensaje={vm.errorCarga ?? undefined}
        accion={{ texto: "Reintentar", onPress: vm.recargar }}
      />
    );
  }

  const s = vm.solicitud;
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.columna}>
        <Text style={styles.titulo} accessibilityRole="header">
          {s.titulo}
        </Text>
        <GaleriaFotos
          titulo={s.titulo}
          fotos={s.fotos.map((f, i) => ({ id: String(i), ...f }))}
        />
        <View style={styles.fila}>
          <Text style={styles.secundario}>Condición declarada</Text>
          <EtiquetaCondicion codigo={s.condicionDeclarada} tamano="md" />
        </View>
        {s.descripcion ? (
          <Text style={styles.parrafo}>{s.descripcion}</Text>
        ) : null}

        <View style={styles.bloque}>
          <Text style={styles.subtitulo}>Reporte</Text>
          <Text style={styles.etiqueta}>¿El artículo es auténtico?</Text>
          <View style={styles.opciones} accessibilityRole="radiogroup">
            {[
              { texto: "Sí, auténtico", valor: true },
              { texto: "No es auténtico", valor: false },
            ].map((o) => {
              const activa = vm.autentico === o.valor;
              return (
                <Pressable
                  key={o.texto}
                  onPress={() => vm.setAutentico(o.valor)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: activa }}
                  style={[styles.opcion, activa && styles.opcionActiva]}
                >
                  <Text
                    style={[
                      styles.opcionTexto,
                      activa && styles.opcionTextoActiva,
                    ]}
                  >
                    {o.texto}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <ErrorMessage message={vm.errores.autentico} />

          {vm.autentico ? (
            <SelectorCondicion
              label="Condición verificada"
              opciones={vm.opcionesCondicion}
              valorId={vm.condicionVerificada}
              cargando={vm.cargandoCondiciones}
              onSeleccionar={vm.setCondicion}
              error={vm.errores.condicionVerificada}
            />
          ) : null}

          <Text style={styles.etiqueta}>
            Observaciones{vm.autentico === false ? "" : " (opcional)"}
          </Text>
          <TextInput
            value={vm.observaciones}
            onChangeText={vm.setObservaciones}
            placeholder={
              vm.autentico === false
                ? "Explica qué indica que no es auténtico"
                : "Detalles que viste al revisar"
            }
            placeholderTextColor={colors.placeholder}
            multiline
            maxLength={OBSERVACIONES_MAXIMO}
            style={styles.input}
            accessibilityLabel="Observaciones del reporte"
          />
          <ErrorMessage message={vm.errores.observaciones} />
        </View>

        <ErrorMessage message={vm.errorEnvio ?? undefined} />
        <PrimaryButton
          title="Enviar"
          onPress={() => void vm.enviar()}
          loading={vm.enviando}
          disabled={vm.enviando}
        />
      </View>
    </ScrollView>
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
  titulo: { color: colors.text, fontFamily: fonts.h2, fontSize: fontSizes.h2 },
  fila: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  secundario: { color: colors.textSecondary, fontFamily: fonts.body },
  parrafo: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    lineHeight: 20,
  },
  bloque: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  subtitulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.price,
  },
  etiqueta: { color: colors.text, fontFamily: fonts.label, fontSize: 14 },
  opciones: { flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" },
  opcion: {
    minHeight: MIN_TOUCH,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  opcionActiva: {
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  opcionTexto: { color: colors.textSecondary, fontFamily: fonts.label },
  opcionTextoActiva: { color: colors.primary },
  input: {
    minHeight: 96,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
    color: colors.text,
    fontFamily: fonts.body,
    textAlignVertical: "top",
  },
});
