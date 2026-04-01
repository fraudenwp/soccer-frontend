import { apiGet } from "src/lib/api-client";
import type { HealthResponse } from "src/types/api";

export function checkHealth(): Promise<HealthResponse> {
  return apiGet<HealthResponse>("/health");
}
