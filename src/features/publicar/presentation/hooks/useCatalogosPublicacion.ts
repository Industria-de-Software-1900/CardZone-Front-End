import { useCallback, useEffect, useRef, useState } from "react";
import type { ObtenerCatalogosPublicacion } from "../../application/ObtenerCatalogosPublicacion";
import type { CatalogosPublicacion } from "../../domain/entities/CatalogosPublicacion";
import { CATALOGOS_PUBLICACION_RESPALDO } from "../../infrastructure/catalogosRespaldo";

interface EstadoCatalogos {
  cargando: boolean;
  catalogos: CatalogosPublicacion;
  error?: string;
  usandoRespaldo: boolean;
}

function combinarConRespaldo(
  recibidos: CatalogosPublicacion,
): CatalogosPublicacion {
  return {
    juegos:
      recibidos.juegos.length > 0
        ? recibidos.juegos
        : CATALOGOS_PUBLICACION_RESPALDO.juegos,
    idiomas:
      recibidos.idiomas.length > 0
        ? recibidos.idiomas
        : CATALOGOS_PUBLICACION_RESPALDO.idiomas,
    condiciones:
      recibidos.condiciones.length > 0
        ? recibidos.condiciones
        : CATALOGOS_PUBLICACION_RESPALDO.condiciones,
    plataformas:
      recibidos.plataformas.length > 0
        ? recibidos.plataformas
        : CATALOGOS_PUBLICACION_RESPALDO.plataformas,
    regiones:
      recibidos.regiones.length > 0
        ? recibidos.regiones
        : CATALOGOS_PUBLICACION_RESPALDO.regiones,
    contenidos:
      recibidos.contenidos.length > 0
        ? recibidos.contenidos
        : CATALOGOS_PUBLICACION_RESPALDO.contenidos,
  };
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
        catalogos: combinarConRespaldo(resultado.value),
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
