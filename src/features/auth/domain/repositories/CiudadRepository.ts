import type { Result } from "../../../../core/result/Result";
import type { Ciudad } from "../entities/Ciudad";

export type CiudadesFallo = "red" | "servidor";

export interface CiudadRepository {
  listar(): Promise<Result<Ciudad[], CiudadesFallo>>;
}
