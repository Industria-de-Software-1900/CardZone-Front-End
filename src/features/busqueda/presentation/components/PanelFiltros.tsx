import React from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ErrorMessage } from "../../../../components/ErrorMessage";
import { OpcionesMultiples } from "../../../../components/OpcionesMultiples";
import { PrimaryButton } from "../../../../components/PrimaryButton";
import { SelectField } from "../../../../components/SelectField";
import { TextField } from "../../../../components/TextField";
import {
  colors,
  fontSizes,
  fonts,
  MIN_TOUCH,
  radius,
  spacing,
} from "../../../../theme/tokens";
import type { CatalogosBusqueda } from "../../domain/entities/CatalogosBusqueda";
import type { usePanelFiltros } from "../hooks/usePanelFiltros";
import {
  aIdNumerico,
  camposPorTipo,
  ID_TODAS,
  opcionesCiudad,
  opcionesCondicion,
  opcionesDe,
} from "../opcionesBusqueda";

interface Props {
  panel: ReturnType<typeof usePanelFiltros>;
  catalogos?: CatalogosBusqueda;
  cargandoCatalogos: boolean;
  errorCatalogos?: string;
  onReintentarCatalogos: () => void;
}

const SOLO_VERIFICADOS = "verificados";

/** Panel de filtros (tarjeta «Filtros» de Figma) con «Aplicar» y «Limpiar». */
export function PanelFiltros({
  panel,
  catalogos,
  cargandoCatalogos,
  errorCatalogos,
  onReintentarCatalogos,
}: Props) {
  const { borrador, errores } = panel;
  const tipo = catalogos?.categorias.find(
    (c) => c.id === borrador.categoria,
  )?.tipo;
  const campos = camposPorTipo(borrador.categoria === null ? undefined : tipo);
  const comunes = { cargando: cargandoCatalogos };

  return (
    <Modal
      visible={panel.abierto}
      transparent
      animationType="slide"
      onRequestClose={panel.cerrar}
    >
      <View style={styles.fondo}>
        <View style={styles.hoja}>
          <View style={styles.cabecera}>
            <Text style={styles.titulo} accessibilityRole="header">
              Filtros
            </Text>
            <Pressable
              onPress={panel.cerrar}
              accessibilityRole="button"
              accessibilityLabel="Cerrar filtros"
              style={styles.cerrar}
            >
              <Text style={styles.cerrarTexto}>✕</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.campos}>
            {errorCatalogos ? (
              <View style={styles.errorCarga}>
                <ErrorMessage message={errorCatalogos} />
                <Pressable
                  onPress={onReintentarCatalogos}
                  accessibilityRole="button"
                  accessibilityLabel="Reintentar carga de filtros"
                  style={styles.limpiar}
                >
                  <Text style={styles.limpiarTexto}>Reintentar</Text>
                </Pressable>
              </View>
            ) : null}
            <SelectField
              label="Categoría"
              valorId={
                borrador.categoria === null
                  ? ID_TODAS
                  : String(borrador.categoria)
              }
              opciones={opcionesDe(catalogos?.categorias ?? [])}
              onSeleccionar={(id) =>
                panel.cambiar({
                  categoria: aIdNumerico(id),
                  juego: null,
                  plataforma: null,
                })
              }
              {...comunes}
            />
            {campos.juego ? (
              <SelectField
                label="Juego"
                valorId={
                  borrador.juego === null ? ID_TODAS : String(borrador.juego)
                }
                opciones={opcionesDe(catalogos?.juegos ?? [])}
                onSeleccionar={(id) =>
                  panel.cambiar({ juego: aIdNumerico(id) })
                }
                {...comunes}
              />
            ) : null}
            {campos.plataforma ? (
              <SelectField
                label="Consola"
                valorId={
                  borrador.plataforma === null
                    ? ID_TODAS
                    : String(borrador.plataforma)
                }
                opciones={opcionesDe(catalogos?.plataformas ?? [])}
                onSeleccionar={(id) =>
                  panel.cambiar({ plataforma: aIdNumerico(id) })
                }
                {...comunes}
              />
            ) : null}
            <SelectField
              label="Condición"
              valorId={borrador.condicion ?? ID_TODAS}
              opciones={catalogos ? opcionesCondicion(catalogos) : []}
              onSeleccionar={(id) =>
                panel.cambiar({ condicion: id === ID_TODAS ? null : id })
              }
              error={errores.condicion}
              {...comunes}
            />

            <View style={styles.precios}>
              <View style={styles.precio}>
                <TextField
                  label="Precio mínimo"
                  placeholder="L 0.00"
                  keyboardType="decimal-pad"
                  value={panel.precioMin}
                  onChangeText={panel.cambiarPrecioMin}
                  error={errores.precioMin}
                />
              </View>
              <View style={styles.precio}>
                <TextField
                  label="Precio máximo"
                  placeholder="L 0.00"
                  keyboardType="decimal-pad"
                  value={panel.precioMax}
                  onChangeText={panel.cambiarPrecioMax}
                  error={errores.precioMax}
                />
              </View>
            </View>

            <SelectField
              label="Ciudad"
              valorId={borrador.ciudad ?? ID_TODAS}
              opciones={catalogos ? opcionesCiudad(catalogos) : []}
              onSeleccionar={(id) =>
                panel.cambiar({ ciudad: id === ID_TODAS ? null : id })
              }
              error={errores.ciudad}
              {...comunes}
            />

            <OpcionesMultiples
              label="Vendedor"
              opciones={[
                { id: SOLO_VERIFICADOS, etiqueta: "Solo verificados" },
              ]}
              seleccionadas={borrador.soloVerificados ? [SOLO_VERIFICADOS] : []}
              onAlternar={() =>
                panel.cambiar({ soloVerificados: !borrador.soloVerificados })
              }
            />
          </ScrollView>

          <View style={styles.acciones}>
            <PrimaryButton
              title="Aplicar"
              onPress={panel.aplicar}
              disabled={!panel.puedeAplicar}
            />
            <Pressable
              onPress={panel.limpiar}
              accessibilityRole="button"
              accessibilityLabel="Limpiar filtros"
              style={styles.limpiar}
            >
              <Text style={styles.limpiarTexto}>Limpiar</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  hoja: {
    maxHeight: "90%",
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titulo: {
    color: colors.text,
    fontFamily: fonts.h2,
    fontSize: fontSizes.h2,
  },
  cerrar: {
    minHeight: MIN_TOUCH,
    minWidth: MIN_TOUCH,
    alignItems: "center",
    justifyContent: "center",
  },
  cerrarTexto: {
    color: colors.textSecondary,
    fontFamily: fonts.button,
    fontSize: fontSizes.h2,
  },
  campos: { gap: spacing.lg, paddingBottom: spacing.md },
  errorCarga: { gap: spacing.xs },
  precios: { flexDirection: "row", gap: spacing.md },
  precio: { flex: 1 },
  acciones: { gap: spacing.xs },
  limpiar: {
    minHeight: MIN_TOUCH,
    alignItems: "center",
    justifyContent: "center",
  },
  limpiarTexto: {
    color: colors.primary,
    fontFamily: fonts.button,
    fontSize: fontSizes.button,
  },
});
