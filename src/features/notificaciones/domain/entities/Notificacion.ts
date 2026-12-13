/** Aviso de la cuenta (`NotificacionDto`). */
export interface Notificacion {
  id: string;
  tipo: string;
  titulo: string;
  texto: string;
  /** Ruta interna de la app (p. ej. `/pedidos/{id}`); null si no lleva a ningún lado. */
  enlace: string | null;
  creadaEn: string;
  /** null = sin leer. */
  leidaEn: string | null;
}

export const estaLeida = (n: Notificacion): boolean => n.leidaEn !== null;

export interface PaginaNotificaciones {
  items: Notificacion[];
  pagina: number;
  total: number;
}

export type CanalNotificacion = "app" | "correo" | "push";

export const CANALES: readonly { id: CanalNotificacion; etiqueta: string }[] = [
  { id: "app", etiqueta: "En la app" },
  { id: "correo", etiqueta: "Correo" },
  { id: "push", etiqueta: "Notificación push" },
];

/** Un tipo de aviso con sus tres canales. Los obligatorios (pagos, seguridad) no se pueden apagar. */
export interface PreferenciaNotificacion {
  tipo: string;
  descripcion: string;
  obligatoria: boolean;
  app: boolean;
  correo: boolean;
  push: boolean;
}
