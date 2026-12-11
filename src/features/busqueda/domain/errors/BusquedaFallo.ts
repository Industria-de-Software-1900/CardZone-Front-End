export type BusquedaFallo =
  | { tipo: "validacion"; mensaje: string }
  | { tipo: "red" }
  | { tipo: "servidor" };
