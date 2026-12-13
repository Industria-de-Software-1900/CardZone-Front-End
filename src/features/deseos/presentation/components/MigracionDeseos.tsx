import { useAuthState } from "../../../../core/auth/AuthStateContext";
import { useDependenciasDeseos } from "../DependenciasDeseos";
import { useMigrarDeseosLocales } from "../hooks/useMigrarDeseosLocales";

/** No dibuja nada: sube los deseos locales a la cuenta cuando hay sesión. */
export function MigracionDeseos() {
  const { estaAutenticado } = useAuthState();
  const { migrarLocales } = useDependenciasDeseos();
  useMigrarDeseosLocales(migrarLocales, estaAutenticado);
  return null;
}
