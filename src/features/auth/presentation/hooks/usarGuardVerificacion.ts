import type { NavigationProp } from "@react-navigation/native";
import type { AuthStackParamList } from "../../../../navigation/types";
import type { CanalFaltante } from "../screens/VerificarScreen";

export interface EstadoVerificacionUsuario {
  correoVerificado?: boolean;
  telefonoVerificado?: boolean;
}

export function resolverCanalFaltante(
  estado?: EstadoVerificacionUsuario,
): CanalFaltante {
  const correoOk = estado?.correoVerificado ?? false;
  const telefonoOk = estado?.telefonoVerificado ?? false;
  if (!correoOk && !telefonoOk) return "ambos";
  if (!correoOk) return "correo";
  return "telefono";
}

export function irAVerificarPorAccion(
  navigation: NavigationProp<AuthStackParamList>,
  accion: "publicar" | "comprar",
  estado?: EstadoVerificacionUsuario,
): void {
  const canalFaltante = resolverCanalFaltante(estado);
  const verbo = accion === "publicar" ? "publicar" : "comprar";

  (
    navigation as unknown as {
      navigate: (name: string, params?: unknown) => void;
    }
  ).navigate("Verificar", {
    canalFaltante,
    aviso: `Debes verificar tu cuenta para poder ${verbo} en CardZone.`,
  });
}

export function manejarRespuesta403Verificacion(
  navigation: NavigationProp<AuthStackParamList>,
  statusCode?: number,
  canalDesdeBack?: CanalFaltante,
): boolean {
  if (statusCode !== 403) return false;

  (
    navigation as unknown as {
      navigate: (name: string, params?: unknown) => void;
    }
  ).navigate("Verificar", {
    canalFaltante: canalDesdeBack ?? "ambos",
    aviso:
      "Tu cuenta requiere verificación pendiente para completar esta acción (403).",
  });
  return true;
}
