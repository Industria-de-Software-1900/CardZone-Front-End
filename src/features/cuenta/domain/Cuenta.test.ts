import {
  canalesPendientes,
  canalFaltante,
  codigoCompleto,
  type EstadoContacto,
  esPlanPremium,
  extraerCodigo,
  iniciales,
  textoMiembroDesde,
  validarCorreo,
  validarEdicionPerfil,
  validarNuevaContrasena,
} from "./Cuenta";

const estado = (cambios: Partial<EstadoContacto> = {}): EstadoContacto => ({
  correo: "j***@mail.com",
  correoVerificado: false,
  telefono: "****-1234",
  telefonoVerificado: false,
  puedePublicarYComprar: false,
  ...cambios,
});

describe("verificación de contacto", () => {
  it("dice qué canal falta: correo, teléfono, ambos o ninguno", () => {
    expect(canalFaltante(estado())).toBe("ambos");
    expect(canalFaltante(estado({ correoVerificado: true }))).toBe("telefono");
    expect(canalFaltante(estado({ telefonoVerificado: true }))).toBe("correo");
    expect(
      canalFaltante(
        estado({ correoVerificado: true, telefonoVerificado: true }),
      ),
    ).toBeNull();
    expect(canalesPendientes(estado())).toEqual(["correo", "telefono"]);
  });

  it("extrae el código de un texto pegado y exige 6 dígitos", () => {
    expect(extraerCodigo("Tu código es 123 456.")).toBe("123456");
    expect(extraerCodigo("12345678")).toBe("123456");
    expect(codigoCompleto("123456")).toBe(true);
    expect(codigoCompleto("12345")).toBe(false);
    expect(codigoCompleto("12a456")).toBe(false);
  });
});

describe("recuperar contraseña", () => {
  it("valida el correo", () => {
    expect(validarCorreo("")).toBeDefined();
    expect(validarCorreo("ana@")).toBeDefined();
    expect(validarCorreo(" ana@mail.com ")).toBeUndefined();
  });

  it("aplica las reglas del registro y la confirmación", () => {
    expect(validarNuevaContrasena("corta1", "corta1").contrasena).toBeDefined();
    expect(
      validarNuevaContrasena("sinnumeros", "sinnumeros").contrasena,
    ).toBeDefined();
    expect(validarNuevaContrasena("Clave1234", "Clave12345").confirmacion).toBe(
      "Las contraseñas no coinciden",
    );
    expect(validarNuevaContrasena("Clave1234", "Clave1234")).toEqual({});
  });
});

describe("perfil", () => {
  it("valida la edición con las reglas del backend", () => {
    const ok = {
      nombreUsuario: "ana_92",
      ciudad: "Tegucigalpa",
      descripcion: "",
    };
    expect(validarEdicionPerfil(ok)).toEqual({});
    expect(
      validarEdicionPerfil({ ...ok, nombreUsuario: "a" }).nombreUsuario,
    ).toBeDefined();
    expect(
      validarEdicionPerfil({ ...ok, nombreUsuario: "ana.92" }).nombreUsuario,
    ).toBeDefined();
    expect(validarEdicionPerfil({ ...ok, ciudad: " " }).ciudad).toBeDefined();
    expect(
      validarEdicionPerfil({ ...ok, descripcion: "x".repeat(301) }).descripcion,
    ).toBeDefined();
  });

  it("arma iniciales, fecha de registro y plan", () => {
    expect(iniciales("Juan Galvez")).toBe("JG");
    expect(iniciales("ricardo_loofy")).toBe("RL");
    expect(iniciales("")).toBe("CZ");
    expect(textoMiembroDesde(new Date(2025, 0, 15))).toBe(
      "Miembro desde enero 2025",
    );
    expect(textoMiembroDesde(null)).toBeNull();
    expect(esPlanPremium("Premium")).toBe(true);
    expect(esPlanPremium("Gratuito")).toBe(false);
  });
});
