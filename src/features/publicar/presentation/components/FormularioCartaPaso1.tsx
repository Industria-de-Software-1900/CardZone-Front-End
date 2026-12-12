import React, { useRef } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { SelectField } from "../../../../components/SelectField";
import { SelectorCondicion } from "../../../../components/SelectorCondicion";
import { TextField } from "../../../../components/TextField";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import type { DatosCartaPaso1 } from "../../domain/entities/BorradorPublicacion";
import type { CatalogosPublicacion } from "../../domain/entities/CatalogosPublicacion";
import type {
  CampoCartaPaso1,
  ErroresPaso1,
} from "../../domain/validation/reglasPaso1";

interface Props {
  datos: DatosCartaPaso1;
  catalogos: CatalogosPublicacion;
  cargandoCatalogos: boolean;
  errores: ErroresPaso1;
  onCambiar: <K extends keyof DatosCartaPaso1>(
    campo: K,
    valor: DatosCartaPaso1[K],
  ) => void;
  onTocar: (campo: CampoCartaPaso1) => void;
}

export function FormularioCartaPaso1({
  datos,
  catalogos,
  cargandoCatalogos,
  errores,
  onCambiar,
  onTocar,
}: Props) {
  const setEdicionRef = useRef<React.ElementRef<typeof TextInput>>(null);

  return (
    <View style={styles.campos}>
      <TextField
        label="Nombre"
        placeholder="Ej: Charizard Base Set Holo"
        value={datos.nombre}
        onChangeText={(t) => onCambiar("nombre", t)}
        onBlur={() => onTocar("nombre")}
        error={errores.nombre}
        returnKeyType="next"
        blurOnSubmit={false}
        onSubmitEditing={() => setEdicionRef.current?.focus()}
      />

      <SelectField
        label="Juego"
        placeholder="Selecciona un juego"
        valorId={datos.juegoId}
        opciones={catalogos.juegos}
        cargando={cargandoCatalogos}
        onSeleccionar={(id) => onCambiar("juegoId", id)}
        onCerrar={() => onTocar("juegoId")}
        error={errores.juegoId}
      />

      <TextField
        ref={setEdicionRef}
        label="Set o edición"
        placeholder="Ej: Base Set / Scarlet & Violet"
        value={datos.setEdicion}
        onChangeText={(t) => onCambiar("setEdicion", t)}
        onBlur={() => onTocar("setEdicion")}
        error={errores.setEdicion}
        returnKeyType="done"
      />

      <SelectField
        label="Idioma"
        placeholder="Selecciona el idioma"
        valorId={datos.idiomaId}
        opciones={catalogos.idiomas}
        cargando={cargandoCatalogos}
        onSeleccionar={(id) => onCambiar("idiomaId", id)}
        onCerrar={() => onTocar("idiomaId")}
        error={errores.idiomaId}
      />

      <SelectorCondicion
        label="Condición (sé honesto)"
        valorId={datos.condicionId}
        opciones={catalogos.condicionesCarta}
        cargando={cargandoCatalogos}
        onSeleccionar={(id) => onCambiar("condicionId", id)}
        onCerrar={() => onTocar("condicionId")}
        error={errores.condicionId}
      />

      <View style={styles.bloqueGraduada}>
        <Text style={styles.etiqueta}>¿Está graduada?</Text>
        <View style={styles.filaOpciones}>
          {[
            { etiqueta: "Sí", valor: true },
            { etiqueta: "No", valor: false },
          ].map((opcion) => {
            const seleccionada = datos.graduada === opcion.valor;
            return (
              <Pressable
                key={opcion.etiqueta}
                onPress={() => {
                  onCambiar("graduada", opcion.valor);
                  onTocar("graduada");
                }}
                accessibilityRole="button"
                accessibilityLabel={`Graduada: ${opcion.etiqueta}`}
                accessibilityState={{ selected: seleccionada }}
                style={[
                  styles.opcionGraduada,
                  seleccionada && styles.opcionGraduadaActiva,
                ]}
              >
                <Text
                  style={[
                    styles.opcionTexto,
                    seleccionada && styles.opcionTextoActivo,
                  ]}
                >
                  {opcion.etiqueta}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <ErrorMessage message={errores.graduada} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  campos: {
    gap: spacing.lg,
  },
  bloqueGraduada: {
    width: "100%",
  },
  etiqueta: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.label,
    marginBottom: spacing.xs,
  },
  filaOpciones: {
    flexDirection: "row",
    gap: spacing.md,
  },
  opcionGraduada: {
    flex: 1,
    minHeight: MIN_TOUCH,
    borderRadius: radius.md,
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  opcionGraduadaActiva: {
    borderColor: colors.primary,
    borderWidth: 1.5,
    backgroundColor: "rgba(7, 153, 245, 0.12)",
  },
  opcionTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  opcionTextoActivo: {
    color: colors.text,
    fontFamily: fonts.button,
  },
});
