/** Texto de la modalidad (`Venta`, `Trade`, `VentaTrade`) para el vendedor. */
export function etiquetaModalidad(modalidad: string): string {
  switch (modalidad) {
    case "Venta":
      return "Venta";
    case "Trade":
      return "Trade";
    case "VentaTrade":
      return "Venta o trade";
    default:
      return modalidad;
  }
}
