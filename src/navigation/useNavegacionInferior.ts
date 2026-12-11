import type { PestanaInferior } from "../components/BarraInferior";

/** Rutas sin parámetros a las que lleva la barra; el `navigation` real de React Navigation las acepta. */
type RutaDeBarra = "Inicio" | "Explorar" | "PublicarPaso1" | "Perfil" | "Login";

/**
 * Qué hace cada pestaña de la barra inferior. «Vender» y «Mi Perfil» piden sesión:
 * sin ella llevan a Login. `onPerfil` permite que una pantalla abra su propio panel de perfil.
 */
export function navegarDesdeBarraInferior(
  navigation: { navigate: (ruta: RutaDeBarra) => void },
  estaAutenticado: boolean,
  pestana: PestanaInferior,
  onPerfil?: () => void,
): void {
  switch (pestana) {
    case "inicio":
      navigation.navigate("Inicio");
      return;
    case "explorar":
      navigation.navigate("Explorar");
      return;
    case "vender":
      navigation.navigate(estaAutenticado ? "PublicarPaso1" : "Login");
      return;
    case "perfil":
      if (!estaAutenticado) navigation.navigate("Login");
      else if (onPerfil) onPerfil();
      else navigation.navigate("Perfil");
      return;
  }
}
