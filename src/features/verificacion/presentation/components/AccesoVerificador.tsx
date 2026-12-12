import React from "react";
import { EstadoVacio } from "../../../../components/EstadoVacio";

/** Mensaje para quien abre la pantalla del verificador sin el rol. */
export function SinRolVerificador({ onVolver }: { onVolver: () => void }) {
  return (
    <EstadoVacio
      icono="🔒"
      titulo="Solo para verificadores"
      mensaje="Esta sección requiere el rol Verificador."
      accion={{ texto: "Volver", onPress: onVolver }}
    />
  );
}
