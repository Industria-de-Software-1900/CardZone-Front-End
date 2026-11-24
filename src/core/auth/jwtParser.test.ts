import { parsearClaimsJwt, esTokenExpirado } from "./jwtParser";

declare const Buffer: {
  from: (str: string, enc?: string) => { toString: (enc?: string) => string };
};

describe("jwtParser", () => {
  function crearTokenJwt(payload: Record<string, unknown>): string {
    const header = Buffer.from(
      JSON.stringify({ alg: "HS256", typ: "JWT" }),
    ).toString("base64");
    const cuerpo = Buffer.from(JSON.stringify(payload)).toString("base64");
    return `${header}.${cuerpo}.firma_falsa`;
  }

  it("parsea usuario con un solo rol como string (JsonValueKind.String)", () => {
    const token = crearTokenJwt({
      sub: "usr-123",
      unique_name: "PokeMaster",
      role: "Comprador",
      exp: Math.floor(Date.now() / 1000) + 900,
    });

    const resultado = parsearClaimsJwt(token);

    expect(resultado).not.toBeNull();
    expect(resultado?.id).toBe("usr-123");
    expect(resultado?.nombreUsuario).toBe("PokeMaster");
    expect(resultado?.roles).toEqual(["Comprador"]);
  });

  it("parsea usuario con múltiples roles como array (JsonValueKind.Array)", () => {
    const token = crearTokenJwt({
      sub: "usr-456",
      unique_name: "AshKetchum",
      role: ["Comprador", "Vendedor"],
      exp: Math.floor(Date.now() / 1000) + 900,
    });

    const resultado = parsearClaimsJwt(token);

    expect(resultado).not.toBeNull();
    expect(resultado?.id).toBe("usr-456");
    expect(resultado?.nombreUsuario).toBe("AshKetchum");
    expect(resultado?.roles).toEqual(["Comprador", "Vendedor"]);
  });

  it("soporta URIs completas de schemas de Microsoft", () => {
    const token = crearTokenJwt({
      "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier":
        "guid-789",
      "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name":
        "RedChampion",
      "http://schemas.microsoft.com/ws/2008/06/identity/claims/role": [
        "Administrador",
        "Vendedor",
      ],
      "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress":
        "red@cardzone.hn",
    });

    const resultado = parsearClaimsJwt(token);

    expect(resultado?.id).toBe("guid-789");
    expect(resultado?.nombreUsuario).toBe("RedChampion");
    expect(resultado?.roles).toEqual(["Administrador", "Vendedor"]);
    expect(resultado?.correo).toBe("red@cardzone.hn");
  });

  it("devuelve null si el token es inválido o corrupto", () => {
    expect(parsearClaimsJwt("")).toBeNull();
    expect(parsearClaimsJwt("token_sin_puntos")).toBeNull();
    expect(parsearClaimsJwt("cabecera.no_es_json.firma")).toBeNull();
  });

  it("esTokenExpirado detecta correctamente si el token expiró", () => {
    const ahora = Math.floor(Date.now() / 1000);
    expect(esTokenExpirado(ahora - 10)).toBe(true);
    expect(esTokenExpirado(ahora + 100)).toBe(false);
    expect(esTokenExpirado(ahora + 30, 60)).toBe(true); // con margen
  });
});
