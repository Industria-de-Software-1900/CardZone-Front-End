import { useCallback } from "react";
import { useConsulta } from "../../../../core/hooks/useConsulta";
import type { ObtenerResumenVendedor } from "../../application/ObtenerResumenVendedor";

/** ViewModel del panel: carga el resumen y permite recargarlo. */
export function usePanelVendedor(obtenerResumen: ObtenerResumenVendedor) {
  return useConsulta(
    useCallback(() => obtenerResumen.ejecutar(), [obtenerResumen]),
  );
}
