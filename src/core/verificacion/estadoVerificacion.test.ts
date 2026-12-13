import { aMiPublicacion } from "../../features/misPublicaciones/infrastructure/mappers/misPublicacionesMapper";
import {
  aVerificacionArticulo,
  esAdministrador,
  esVerificador,
} from "./estadoVerificacion";

describe("estado de verificación", () => {
  it("lee el objeto verificacion o el estado suelto", () => {
    expect(
      aVerificacionArticulo({ estado: "Rechazada", motivo: "Fotos borrosas" }),
    ).toEqual({ estado: "Rechazada", motivo: "Fotos borrosas" });
    expect(aVerificacionArticulo(undefined, "Pendiente")).toEqual({
      estado: "Pendiente",
      motivo: null,
    });
    expect(aVerificacionArticulo({ estado: "Otro" })).toBeNull();
    expect(aVerificacionArticulo(null)).toBeNull();
  });

  it("Mis publicaciones mapea la verificación de cada anuncio", () => {
    expect(
      aMiPublicacion({
        id: "p1",
        estado: "Activa",
        estadoVerificacion: "Verificada",
      })?.verificacion,
    ).toEqual({ estado: "Verificada", motivo: null });
    expect(
      aMiPublicacion({ id: "p2", estado: "Activa" })?.verificacion,
    ).toBeNull();
  });

  it("reconoce el rol Verificador sin importar mayúsculas", () => {
    expect(esVerificador(["Comprador", "verificador"])).toBe(true);
    expect(esVerificador(["Administrador"])).toBe(false);
    expect(esVerificador(undefined)).toBe(false);
  });
});

describe("esAdministrador", () => {
  it("acepta Administrador y Super_Administrador sin importar mayúsculas", () => {
    expect(esAdministrador(["Comprador", "administrador"])).toBe(true);
    expect(esAdministrador(["Super_Administrador"])).toBe(true);
    expect(esAdministrador(["Verificador"])).toBe(false);
    expect(esAdministrador(undefined)).toBe(false);
  });
});
