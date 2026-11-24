export interface UsuarioSesion {
  id: string;
  nombreUsuario: string;
  roles: string[];
  correo?: string;
  expiracion?: number;
}

/**
 * Decodifica una cadena en formato Base64URL soportando caracteres UTF-8.
 */
function decodificarBase64Url(base64Url: string): string {
  let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4 !== 0) {
    base64 += "=";
  }

  if (typeof atob === "function") {
    const raw = atob(base64);
    try {
      return decodeURIComponent(
        Array.from(raw)
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join(""),
      );
    } catch {
      return raw;
    }
  }

  // Fallback puro si atob no está disponible en el entorno
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
  let str = "";
  for (let i = 0; i < base64.length; i += 4) {
    const enc1 = chars.indexOf(base64.charAt(i));
    const enc2 = chars.indexOf(base64.charAt(i + 1));
    const enc3 = chars.indexOf(base64.charAt(i + 2));
    const enc4 = chars.indexOf(base64.charAt(i + 3));

    const chr1 = (enc1 << 2) | (enc2 >> 4);
    const chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
    const chr3 = ((enc3 & 3) << 6) | enc4;

    str += String.fromCharCode(chr1);
    if (enc3 !== 64 && chr2 !== 0) str += String.fromCharCode(chr2);
    if (enc4 !== 64 && chr3 !== 0) str += String.fromCharCode(chr3);
  }
  return str;
}

const CLAIM_NAME_IDENTIFIER =
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";
const CLAIM_NAME = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name";
const CLAIM_EMAIL =
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress";
const CLAIM_ROLE_URI =
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

/**
 * Parsea el payload de un accessToken JWT emitido por ASP.NET Core.
 * Soporta roles tanto si vienen como un string único o como un array de strings.
 */
export function parsearClaimsJwt(token: string): UsuarioSesion | null {
  if (!token || typeof token !== "string") return null;

  const partes = token.split(".");
  if (partes.length < 2) return null;

  try {
    const jsonTexto = decodificarBase64Url(partes[1]);
    const payload = JSON.parse(jsonTexto) as Record<string, unknown>;

    const id = String(
      payload.sub ?? payload[CLAIM_NAME_IDENTIFIER] ?? payload.id ?? "",
    );
    const nombreUsuario = String(
      payload.unique_name ?? payload[CLAIM_NAME] ?? payload.name ?? "",
    );
    const correo =
      (payload.email ?? payload[CLAIM_EMAIL])
        ? String(payload.email ?? payload[CLAIM_EMAIL])
        : undefined;

    // Extracción de roles (soporta string único o arreglo string[])
    const rolesCrudos =
      payload.role ?? payload[CLAIM_ROLE_URI] ?? payload.roles;
    let roles: string[] = [];

    if (Array.isArray(rolesCrudos)) {
      roles = rolesCrudos.map((r) => String(r)).filter((r) => r.length > 0);
    } else if (typeof rolesCrudos === "string" && rolesCrudos.length > 0) {
      roles = [rolesCrudos];
    }

    const expiracion =
      typeof payload.exp === "number" ? payload.exp : undefined;

    return {
      id,
      nombreUsuario,
      roles,
      correo,
      expiracion,
    };
  } catch {
    return null;
  }
}

/**
 * Verifica si el token ha expirado.
 * @param expiracionSegundos Timestamp en segundos (claim exp)
 * @param margenSegundos Margen de anticipación en segundos (default 0)
 */
export function esTokenExpirado(
  expiracionSegundos?: number,
  margenSegundos = 0,
): boolean {
  if (!expiracionSegundos) return false;
  const ahoraSegundos = Math.floor(Date.now() / 1000);
  return expiracionSegundos <= ahoraSegundos + margenSegundos;
}
