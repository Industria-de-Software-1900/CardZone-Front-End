import AsyncStorage from "@react-native-async-storage/async-storage";
import type { HttpClient } from "../core/http/HttpClient";
import {
  ListarDeseos,
  MigrarDeseosLocales,
  QuitarDeseo,
} from "../features/deseos/application/CasosDeseos";
import { DeseosLocalesAsyncStorage } from "../features/deseos/infrastructure/DeseosLocalesAsyncStorage";
import { HttpDeseosRepository } from "../features/deseos/infrastructure/HttpDeseosRepository";
import type { DependenciasDeseos } from "../features/deseos/presentation/DependenciasDeseos";

/** Raíz de composición (IoC) para la lista de deseos. */
export function crearDependenciasDeseos(http: HttpClient): DependenciasDeseos {
  const repository = new HttpDeseosRepository(http);
  return {
    listar: new ListarDeseos(repository),
    quitar: new QuitarDeseo(repository),
    migrarLocales: new MigrarDeseosLocales(
      repository,
      new DeseosLocalesAsyncStorage(AsyncStorage),
    ),
  };
}
