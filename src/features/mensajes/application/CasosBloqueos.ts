import type { BloqueosRepository } from "../domain/repositories/BloqueosRepository";

export class ListarBloqueados {
  constructor(private readonly repository: BloqueosRepository) {}
  ejecutar() {
    return this.repository.listar();
  }
}

export class BloquearUsuario {
  constructor(private readonly repository: BloqueosRepository) {}
  ejecutar(usuarioId: string) {
    return this.repository.bloquear(usuarioId);
  }
}

export class DesbloquearUsuario {
  constructor(private readonly repository: BloqueosRepository) {}
  ejecutar(usuarioId: string) {
    return this.repository.desbloquear(usuarioId);
  }
}
