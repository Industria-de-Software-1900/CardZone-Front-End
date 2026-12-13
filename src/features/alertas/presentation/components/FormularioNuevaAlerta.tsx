import React from "react";
import { StyleSheet, View } from "react-native";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { OpcionesMultiples } from "../../../../components/OpcionesMultiples";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { SelectField } from "../../../../components/SelectField";
import { TextField } from "../../../../components/TextField";
import { spacing } from "../../../../theme/tokens";
import {
  MAX_CIUDAD_ALERTA,
  MAX_TEXTO_ALERTA,
  type OpcionesAlerta,
} from "../../domain/entities/Alerta";
import type { FormularioAlerta } from "../../domain/validation/reglasAlerta";
import { useDependenciasAlertas } from "../DependenciasAlertas";
import { useNuevaAlerta } from "../hooks/useNuevaAlerta";

const CUALQUIERA = "";

interface Props {
  opciones: OpcionesAlerta;
  inicial: FormularioAlerta;
  onCreada: () => void;
  onSesionExpirada: () => void;
}

/** Formulario de la alerta: al menos un criterio entre texto, categoría, condición, ciudad o precio. */
export function FormularioNuevaAlerta({
  opciones,
  inicial,
  onCreada,
  onSesionExpirada,
}: Props) {
  const { crear } = useDependenciasAlertas();
  const vm = useNuevaAlerta(crear, inicial, onCreada);
  const { formulario: f, errores } = vm;

  React.useEffect(() => {
    if (vm.sesionExpirada) onSesionExpirada();
  }, [vm.sesionExpirada, onSesionExpirada]);

  const tipo =
    opciones.categorias.find((c) => c.codigo === f.categoria)?.tipo ?? null;
  const condiciones = tipo ? opciones.condiciones[tipo] : [];

  return (
    <View style={styles.formulario}>
      <ErrorMessage message={errores.general} />
      <TextField
        label="Texto"
        placeholder="Ej: Charizard"
        maxLength={MAX_TEXTO_ALERTA}
        value={f.texto}
        onChangeText={(t) => vm.cambiar("texto", t)}
        onBlur={() => vm.marcarTocado("texto")}
        error={errores.texto}
      />
      <SelectField
        label="Categoría"
        placeholder="Cualquier categoría"
        valorId={f.categoria ?? CUALQUIERA}
        opciones={[
          { id: CUALQUIERA, etiqueta: "Cualquier categoría" },
          ...opciones.categorias.map((c) => ({
            id: c.codigo,
            etiqueta: c.nombre,
          })),
        ]}
        onSeleccionar={(id) =>
          vm.seleccionarCategoria(id === CUALQUIERA ? null : id)
        }
      />
      {condiciones.length > 0 ? (
        <OpcionesMultiples
          label="Condición"
          opciones={condiciones.map((c) => ({
            id: c.codigo,
            etiqueta: `${c.nombre} (${c.codigo})`,
          }))}
          seleccionadas={f.condicion}
          onAlternar={vm.alternarCondicion}
          error={errores.condicion}
        />
      ) : null}
      <TextField
        label="Ciudad"
        placeholder="Ej: Tegucigalpa"
        maxLength={MAX_CIUDAD_ALERTA}
        value={f.ciudad}
        onChangeText={(t) => vm.cambiar("ciudad", t)}
        onBlur={() => vm.marcarTocado("ciudad")}
        error={errores.ciudad}
      />
      <TextField
        label="Precio máximo"
        prefix="L"
        placeholder="Ej: 500.00"
        keyboardType="decimal-pad"
        value={f.precioMaximo}
        onChangeText={(t) => vm.cambiar("precioMaximo", t)}
        onBlur={() => vm.marcarTocado("precioMaximo")}
        error={errores.precioMaximo}
      />
      <PrimaryButton
        title="Crear alerta"
        loadingLabel="Creando la alerta"
        loading={vm.enviando}
        disabled={vm.enviando}
        onPress={() => void vm.enviar()}
      />
    </View>
  );
}

const styles = StyleSheet.create({ formulario: { gap: spacing.xl } });
