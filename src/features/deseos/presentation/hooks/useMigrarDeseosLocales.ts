import { useEffect } from "react";
import type { MigrarDeseosLocales } from "../../application/CasosDeseos";

/**
 * Sube a la cuenta los deseos guardados en el teléfono, una vez por inicio de sesión
 * y en silencio. Si falla, se conservan y se reintenta en el próximo inicio.
 */
export function useMigrarDeseosLocales(
  migrar: MigrarDeseosLocales,
  estaAutenticado: boolean,
) {
  useEffect(() => {
    if (!estaAutenticado) return;
    void migrar.ejecutar();
  }, [migrar, estaAutenticado]);
}
