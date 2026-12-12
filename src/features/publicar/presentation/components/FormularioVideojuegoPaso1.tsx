import React from "react";
import { StyleSheet, View } from "react-native";
import { SelectField } from "../../../../components/SelectField";
import { SelectorCondicion } from "../../../../components/SelectorCondicion";
import { TextField } from "../../../../components/TextField";
import { spacing } from "../../../../theme/tokens";
import type { DatosVideojuegoPaso1 } from "../../domain/entities/BorradorPublicacion";
import type { CatalogosPublicacion } from "../../domain/entities/CatalogosPublicacion";
import type {
  CampoVideojuegoPaso1,
  ErroresPaso1,
} from "../../domain/validation/reglasPaso1";

interface Props {
  datos: DatosVideojuegoPaso1;
  catalogos: CatalogosPublicacion;
  cargandoCatalogos: boolean;
  errores: ErroresPaso1;
  onCambiar: <K extends keyof DatosVideojuegoPaso1>(
    campo: K,
    valor: DatosVideojuegoPaso1[K],
  ) => void;
  onTocar: (campo: CampoVideojuegoPaso1) => void;
}

export function FormularioVideojuegoPaso1({
  datos,
  catalogos,
  cargandoCatalogos,
  errores,
  onCambiar,
  onTocar,
}: Props) {
  return (
    <View style={styles.campos}>
      <TextField
        label="Nombre"
        placeholder="Ej: Super Mario 64"
        value={datos.nombre}
        onChangeText={(t) => onCambiar("nombre", t)}
        onBlur={() => onTocar("nombre")}
        error={errores.nombre}
        returnKeyType="done"
      />

      <SelectField
        label="Plataforma"
        placeholder="Selecciona la plataforma"
        valorId={datos.plataformaId}
        opciones={catalogos.plataformas}
        cargando={cargandoCatalogos}
        onSeleccionar={(id) => onCambiar("plataformaId", id)}
        onCerrar={() => onTocar("plataformaId")}
        error={errores.plataformaId}
      />

      <SelectField
        label="Región"
        placeholder="Selecciona la región"
        valorId={datos.regionId}
        opciones={catalogos.regiones}
        cargando={cargandoCatalogos}
        onSeleccionar={(id) => onCambiar("regionId", id)}
        onCerrar={() => onTocar("regionId")}
        error={errores.regionId}
      />

      <SelectField
        label="Contenido"
        placeholder="Selecciona el contenido"
        valorId={datos.contenidoId}
        opciones={catalogos.contenidos}
        cargando={cargandoCatalogos}
        onSeleccionar={(id) => onCambiar("contenidoId", id)}
        onCerrar={() => onTocar("contenidoId")}
        error={errores.contenidoId}
      />

      <SelectorCondicion
        label="Condición (sé honesto)"
        valorId={datos.condicionId}
        opciones={catalogos.condicionesVideojuego}
        cargando={cargandoCatalogos}
        onSeleccionar={(id) => onCambiar("condicionId", id)}
        onCerrar={() => onTocar("condicionId")}
        error={errores.condicionId}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  campos: {
    gap: spacing.lg,
  },
});
