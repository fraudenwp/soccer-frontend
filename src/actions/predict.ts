import { apiPost } from "src/lib/api-client";
import type { PredictRequest, PredictResponse } from "src/types/api";

export function predictMatch(req: PredictRequest): Promise<PredictResponse> {
  return apiPost<PredictResponse>("/predict", req);
}
