/** Muestra los 8 dígitos como 9999-1234. El valor guardado sigue siendo solo dígitos. */
export const formatearTelefono = (digitos: string): string =>
  digitos.length > 4 ? `${digitos.slice(0, 4)}-${digitos.slice(4)}` : digitos;
