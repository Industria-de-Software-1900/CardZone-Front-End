import { useCallback, useEffect, useRef, useState } from "react";
import type { ObtenerCatalogosPublicacion } from "../../application/ObtenerCatalogosPublicacion";
import type { CatalogosPublicacion } from "../../domain/entities/CatalogosPublicacion";
import { combinarCatalogos } from "../../domain/services/combinarCatalogos";
import { CATALOGOS_PUBLICACION_RESPALDO } from "../../infrastructure/catalogosRespaldo";

interface EstadoCatalogos {
  cargando: boolean;
  catalogos: CatalogosPublicacion;
  error?: string;
  usandoRespaldo: boolean;
}

export function useCatalogosPublicacion(
  obtenerCatalogos: ObtenerCatalogosPublicacion,
) {
  const [estado, setEstado] = useState<EstadoCatalogos>({
    cargando: true,
    catalogos: CATALOGOS_PUBLICACION_RESPALDO,
    usandoRespaldo: false,
  });
  const montado = useRef(true);

  const cargar = useCallback(async () => {
    const resultado = await obtenerCatalogos.ejecutar();
    if (!montado.current) return;

    if (resultado.ok) {
      setEstado({
        cargando: false,
        catalogos: combinarCatalogos(
          resultado.value,
          CATALOGOS_PUBLICACION_RESPALDO,
        ),
        usandoRespaldo: false,
      });
      return;
    }

    setEstado({
      cargando: false,
      catalogos: CATALOGOS_PUBLICACION_RESPALDO,
      usandoRespaldo: true,
      error:
        resultado.error === "red"
          ? "Sin conexión con el servidor. Mostrando catálogos de respaldo."
          : "No se pudieron cargar los catálogos del servidor. Mostrando opciones de respaldo.",
    });
  }, [obtenerCatalogos]);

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
