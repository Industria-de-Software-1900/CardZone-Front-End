import type { NavigationProp } from "@react-navigation/native";
import { useEffect } from "react";
import { useAuthState } from "../../../../core/auth/AuthStateContext";
import type { AuthStackParamList } from "../../../../navigation/types";
import { useDependenciasCuentaOpcional } from "../../../cuenta/presentation/DependenciasCuenta";

export type AccionProtegida = "publicar" | "comprar";

export const avisoVerificacion = (accion: AccionProtegida) =>
  `Debes verificar tu correo y tu teléfono para poder ${accion} en CARDZONE.`;

/** Lleva a Verificar con un aviso; reemplaza la pantalla actual para no volver a ella sin verificar. */
export function irAVerificar(
  navigation: NavigationProp<AuthStackParamList>,
  accion: AccionProtegida,
): void {
  const nav = navigation as unknown as {
    replace?: (name: "Verificar", params: object) => void;
    navigate: (name: "Verificar", params: object) => void;
  };
  const params = {
    aviso: avisoVerificacion(accion),
    destinoTrasVerificar: accion === "publicar" ? "PublicarPaso1" : undefined,
  };
  if (nav.replace) nav.replace("Verificar", params);
  else nav.navigate("Verificar", params);
}

/**
 * Guarda de HU-01.4: al abrir publicar o comprar consulta el estado de verificación y,
 * si falta el correo o el teléfono, lleva a Verificar. Sin red no bloquea: el backend
 * responde 403 de todos modos.
 */
export function useRequiereVerificacion(
  navigation: NavigationProp<AuthStackParamList>,
  accion: AccionProtegida,
): void {
  const { estaAutenticado } = useAuthState();
  const deps = useDependenciasCuentaOpcional();

  useEffect(() => {
    if (!deps || !estaAutenticado) return;
    let activa = true;
    void deps.consultarEstado.ejecutar().then((r) => {
      if (activa && r.ok && !r.value.puedePublicarYComprar)
        irAVerificar(navigation, accion);
    });
    return () => {
      activa = false;
    };
  }, [deps, estaAutenticado, navigation, accion]);
}
