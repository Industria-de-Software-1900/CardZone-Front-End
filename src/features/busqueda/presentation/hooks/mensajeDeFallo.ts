import type { BusquedaFallo } from "../../domain/errors/BusquedaFallo";

export const mensajeDeFallo = (fallo: BusquedaFallo): string => {
  switch (fallo.tipo) {
    case "validacion":
      return fallo.mensaje;
    case "red":
      return "Sin conexión con el servidor. Revise su internet e intente de nuevo.";
    case "servidor":
      return "No se pudo realizar la búsqueda. Intente de nuevo.";
  }
};
