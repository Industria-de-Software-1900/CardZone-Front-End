import { Platform } from "react-native";
import { colors } from "./tokens";

const ID_ESTILO = "cardzone-estilos-web";
const CAMPOS_AUTOCOMPLETADOS = [
  "input:-webkit-autofill",
  "input:-webkit-autofill:hover",
  "input:-webkit-autofill:focus",
  "input:-webkit-autofill:active",
  "textarea:-webkit-autofill",
  "textarea:-webkit-autofill:focus",
].join(",");

/** CSS que el navegador no deja controlar desde los estilos de React Native. */
export const CSS_WEB = `
:root { color-scheme: dark; }
${CAMPOS_AUTOCOMPLETADOS} {
  -webkit-text-fill-color: ${colors.text};
  caret-color: ${colors.text};
  -webkit-box-shadow: 0 0 0 1000px ${colors.inputBackground} inset;
  box-shadow: 0 0 0 1000px ${colors.inputBackground} inset;
  transition: background-color 600000s 0s, color 600000s 0s;
}
::selection { background: ${colors.primary}; color: ${colors.onPrimary}; }
`;

/**
 * Evita que el autocompletado de credenciales y la selección de texto pinten
 * los campos en blanco o amarillo sobre el tema oscuro. Solo actúa en web.
 */
export function aplicarEstilosWeb(): void {
  if (Platform.OS !== "web" || typeof document === "undefined") return;
  if (document.getElementById(ID_ESTILO)) return;
  const estilo = document.createElement("style");
  estilo.id = ID_ESTILO;
  estilo.textContent = CSS_WEB;
  document.head.appendChild(estilo);
}
