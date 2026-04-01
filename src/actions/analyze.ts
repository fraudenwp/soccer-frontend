import { apiPost, LLM_TIMEOUT_MS } from "src/lib/api-client";
import type { AnalyzeRequest, AnalyzeResponse } from "src/types/api";

export function analyzeMatch(req: AnalyzeRequest): Promise<AnalyzeResponse> {
  return apiPost<AnalyzeResponse>("/analyze", req, LLM_TIMEOUT_MS);
}
