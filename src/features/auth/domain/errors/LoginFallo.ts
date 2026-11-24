export type LoginFallo =
  | {
      tipo: "validacion";
      errores: Record<string, string>;
    }
  | {
      tipo: "credencialesInvalidas";
      mensaje: string;
    }
  | {
      tipo: "bloqueado";
      segundosRestantes?: number;
      mensaje: string;
    }
  | {
      tipo: "red";
      mensaje: string;
    }
  | {
      tipo: "servidor";
      mensaje: string;
    }
  | {
      tipo: "inesperado";
      mensaje: string;
    };
