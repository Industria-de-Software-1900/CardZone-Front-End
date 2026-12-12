import { NavigationContainer } from "@react-navigation/native";
import React, { ReactNode, useMemo } from "react";
import { useAuthState } from "../core/auth/AuthStateContext";
import { crearLinking } from "./linking";

/** Contenedor de navegación; espera a conocer la sesión para decidir si respeta la URL con la que se abrió. */
export function ContenedorNavegacion({ children }: { children: ReactNode }) {
  const { estaAutenticado, cargando } = useAuthState();
  const linking = useMemo(
    () => crearLinking(estaAutenticado),
    // Solo importa la sesión que había al abrir; los cambios posteriores no deben reiniciar la navegación.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cargando],
  );

  if (cargando) return null;

  return (
    <NavigationContainer
      linking={linking}
      documentTitle={{
        formatter: (options) =>
          options?.title ? `${options.title} · CARDZONE` : "CARDZONE",
      }}
    >
      {children}
    </NavigationContainer>
  );
}
