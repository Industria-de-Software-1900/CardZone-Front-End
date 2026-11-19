import { useCallback, useEffect, useRef, useState } from "react";
import type { ListarCiudades } from "../../application/ListarCiudades";
import type { Ciudad } from "../../domain/entities/Ciudad";

interface Estado {
  cargando: boolean;
  ciudades: Ciudad[];
  error?: string;
}

export function useCiudades(listarCiudades: ListarCiudades) {
  const [estado, setEstado] = useState<Estado>({
    cargando: true,
    ciudades: [],
  });
  const montado = useRef(true);

  const cargar = useCallback(async () => {
    const resultado = await listarCiudades.ejecutar();
    if (!montado.current) return;

    if (resultado.ok) {
      setEstado({ cargando: false, ciudades: resultado.value });
    } else {
      setEstado({
        cargando: false,
        ciudades: [],
        error:
          resultado.error === "red"
            ? "No se pudieron cargar las ciudades. Revise su conexión."
            : "No se pudieron cargar las ciudades.",
      });
    }
  }, [listarCiudades]);

  const recargar = useCallback(() => {
    setEstado((anterior) => ({
      ...anterior,
      cargando: true,
      error: undefined,
    }));
    void cargar();
  }, [cargar]);

  useEffect(() => {
    montado.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void cargar();
    return () => {
      montado.current = false;
    };
  }, [cargar]);

  return { ...estado, recargar };
}
