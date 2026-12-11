import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { SelectField } from "../../../../components/SelectField";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import {
  FILTROS_VACIOS,
  rangoPrecioValido,
  type FiltrosBusqueda,
} from "../../domain/entities/FiltrosBusqueda";
import {
  tipoDeCategoria,
  type Opcion,
  type OpcionesFiltro,
} from "../../domain/entities/OpcionesFiltro";

interface Props {
  visible: boolean;
  filtros: FiltrosBusqueda;
  opciones: OpcionesFiltro;
  ciudades: Opcion[];
  onAplicar: (filtros: FiltrosBusqueda) => void;
  onCerrar: () => void;
}

const aNumero = (t: string): number | null => {
  const n = Number(t.replace(",", "."));
  return t.trim() !== "" && Number.isFinite(n) && n >= 0 ? n : null;
};

/**
 * Panel de filtros (Figma Resultados/Videojuegos filtro). Edita una copia hasta Aplicar.
 * El padre debe darle una `key` distinta al abrirlo para reiniciar la copia.
 */
export function PanelFiltros({
  visible,
  filtros,
  opciones,
  ciudades,
  onAplicar,
  onCerrar,
}: Props) {
  const insets = useSafeAreaInsets();
  // Se monta de nuevo cada vez que se abre (key en el padre): parte de los filtros aplicados.
  const [borrador, setBorrador] = useState(filtros);
  const [precioMin, setPrecioMin] = useState(
    filtros.precioMin?.toString() ?? "",
  );
  const [precioMax, setPrecioMax] = useState(
    filtros.precioMax?.toString() ?? "",
  );

  const cambiar = (cambios: Partial<FiltrosBusqueda>) =>
    setBorrador((b) => ({ ...b, ...cambios }));

  const tipo = tipoDeCategoria(opciones, borrador.categoria);
  const condiciones = tipo
    ? opciones.condiciones[tipo]
    : [
        ...opciones.condiciones.carta,
        ...opciones.condiciones.videojuego,
      ].filter((c, i, todas) => todas.findIndex((o) => o.id === c.id) === i);

  const final: FiltrosBusqueda = {
    ...borrador,
    precioMin: aNumero(precioMin),
    precioMax: aNumero(precioMax),
  };
  const precioValido = rangoPrecioValido(final);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onCerrar}
    >
      <Pressable
        style={styles.fondo}
        onPress={onCerrar}
        accessibilityLabel="Cerrar filtros"
      />
      <View
        style={[
          styles.hoja,
          { paddingBottom: Math.max(insets.bottom, spacing.lg) },
        ]}
      >
        <View style={styles.cabecera}>
          <Text style={styles.titulo} accessibilityRole="header">
            Filtros
          </Text>
          <Pressable
            onPress={onCerrar}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Cerrar"
          >
            <Text style={styles.cerrar}>✕</Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.cuerpo}
          keyboardShouldPersistTaps="handled"
        >
          <Grupo titulo="Categoría">
            <Chips
              opciones={[{ id: "", etiqueta: "Todas" }, ...opciones.categorias]}
              seleccion={borrador.categoria ?? ""}
              onSeleccionar={(id) =>
                cambiar({
                  categoria: id || null,
                  juego: null,
                  plataforma: null,
                  condicion: null,
                })
              }
            />
          </Grupo>

          {tipo === "carta" ? (
            <SelectField
              label="Juego"
              placeholder="Todos los juegos"
              valorId={borrador.juego}
              opciones={opciones.juegos}
              onSeleccionar={(id) => cambiar({ juego: id })}
            />
          ) : tipo === "videojuego" ? (
            <SelectField
              label="Plataforma"
              placeholder="Todas las plataformas"
              valorId={borrador.plataforma}
              opciones={opciones.plataformas}
              onSeleccionar={(id) => cambiar({ plataforma: id })}
            />
          ) : null}

          {condiciones.length > 0 ? (
            <Grupo titulo="Condición">
              <Chips
                opciones={[{ id: "", etiqueta: "Cualquiera" }, ...condiciones]}
                seleccion={borrador.condicion ?? ""}
                onSeleccionar={(id) => cambiar({ condicion: id || null })}
              />
            </Grupo>
          ) : null}

          <Grupo titulo="Rango de precio (L.)">
            <View style={styles.filaPrecio}>
              <TextInput
                value={precioMin}
                onChangeText={setPrecioMin}
                placeholder="Mínimo"
                placeholderTextColor={colors.placeholder}
                keyboardType="decimal-pad"
                style={styles.input}
                accessibilityLabel="Precio mínimo"
              />
              <Text style={styles.separador}>–</Text>
              <TextInput
                value={precioMax}
                onChangeText={setPrecioMax}
                placeholder="Máximo"
                placeholderTextColor={colors.placeholder}
                keyboardType="decimal-pad"
                style={styles.input}
                accessibilityLabel="Precio máximo"
              />
            </View>
            {!precioValido ? (
              <Text style={styles.error}>
                El mínimo no puede ser mayor que el máximo.
              </Text>
            ) : null}
          </Grupo>

          <SelectField
            label="Ciudad"
            placeholder="Todas las ciudades"
            valorId={borrador.ciudad}
            opciones={ciudades}
            onSeleccionar={(id) => cambiar({ ciudad: id })}
          />

          <View style={styles.filaSwitch}>
            <Text style={styles.grupoTitulo}>Solo vendedores verificados</Text>
            <Switch
              value={borrador.soloVerificados}
              onValueChange={(v) => cambiar({ soloVerificados: v })}
              trackColor={{ true: colors.primary, false: colors.border }}
              accessibilityLabel="Solo vendedores verificados"
            />
          </View>
        </ScrollView>

        <View style={styles.acciones}>
          <Pressable
            onPress={() => {
              setBorrador({
                ...FILTROS_VACIOS,
                q: filtros.q,
                orden: filtros.orden,
              });
              setPrecioMin("");
              setPrecioMax("");
            }}
            accessibilityRole="button"
            style={styles.botonLimpiar}
          >
            <Text style={styles.botonLimpiarTexto}>Limpiar</Text>
          </Pressable>
          <View style={styles.flex}>
            <PrimaryButton
              title="Aplicar"
              disabled={!precioValido}
              onPress={() => onAplicar(final)}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Grupo({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.grupo}>
      <Text style={styles.grupoTitulo}>{titulo}</Text>
      {children}
    </View>
  );
}

function Chips({
  opciones,
  seleccion,
  onSeleccionar,
}: {
  opciones: Opcion[];
  seleccion: string;
  onSeleccionar: (id: string) => void;
}) {
  return (
    <View style={styles.chips}>
      {opciones.map((o) => {
        const activa = o.id === seleccion;
        return (
          <Pressable
            key={o.id || "todas"}
            onPress={() => onSeleccionar(o.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: activa }}
            style={[styles.chip, activa && styles.chipActiva]}
          >
            <Text style={[styles.chipTexto, activa && styles.chipTextoActiva]}>
              {o.etiqueta}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)" },
  hoja: {
    maxHeight: "88%",
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cabecera: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.xl,
    paddingBottom: spacing.md,
  },
  titulo: { color: colors.text, fontFamily: fonts.h2, fontSize: fontSizes.h2 },
  cerrar: { color: colors.textSecondary, fontSize: 18 },
  cuerpo: {
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
    paddingBottom: spacing.lg,
  },
  grupo: { gap: spacing.sm },
  grupoTitulo: {
    color: colors.text,
    fontFamily: fonts.label,
    fontSize: fontSizes.body,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    minHeight: 34,
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActiva: {
    borderColor: colors.primary,
    backgroundColor: "rgba(7,153,245,0.15)",
  },
  chipTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.label,
    fontSize: fontSizes.bodySmall,
  },
  chipTextoActiva: { color: colors.text },
  filaPrecio: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  input: {
    flex: 1,
    height: MIN_TOUCH,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
    color: colors.text,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.body,
  },
  separador: { color: colors.textSecondary },
  error: {
    color: colors.errorText,
    fontFamily: fonts.bodySmall,
    fontSize: fontSizes.bodySmall,
  },
  filaSwitch: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  acciones: {
    flexDirection: "row",
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  botonLimpiar: {
    minHeight: MIN_TOUCH,
    paddingHorizontal: spacing.xl,
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  botonLimpiarTexto: {
    color: colors.text,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
  flex: { flex: 1 },
});
