import { apiDelete, apiGet, apiPatch, apiPost } from "src/lib/api-client";
import type {
  AnalysisRecord,
  BulkDeleteRequest,
  BulkDeleteResponse,
  MatchCreate,
  MatchDetail,
  MatchListItem,
  MatchResultUpdate,
  PredictionRecord,
} from "src/types/api";

export function listMatches(): Promise<MatchListItem[]> {
  return apiGet<MatchListItem[]>("/matches");
}

export function createMatch(body: MatchCreate): Promise<MatchDetail> {
  return apiPost<MatchDetail>("/matches", body);
}

export function getMatch(id: number): Promise<MatchDetail> {
  return apiGet<MatchDetail>(`/matches/${id}`);
}

export function setMatchResult(
  id: number,
  body: MatchResultUpdate
): Promise<MatchDetail> {
  return apiPatch<MatchDetail>(`/matches/${id}/result`, body);
}

export function predictForMatch(id: number): Promise<PredictionRecord> {
  return apiPost<PredictionRecord>(`/matches/${id}/predict`);
}

export function analyzeForMatch(
  id: number,
  model?: string
): Promise<AnalysisRecord> {
  const path =
    model != null
      ? `/matches/${id}/analyze?model=${encodeURIComponent(model)}`
      : `/matches/${id}/analyze`;
  return apiPost<AnalysisRecord>(path);
}

export function deleteMatch(id: number): Promise<void> {
  return apiDelete(`/matches/${id}`);
}

export function deleteMatchesBulk(ids: number[]): Promise<BulkDeleteResponse> {
  const body: BulkDeleteRequest = { ids };
  return apiPost<BulkDeleteResponse>("/matches/bulk", body);
}

export function deleteAllMatches(): Promise<BulkDeleteResponse> {
  return apiDelete<BulkDeleteResponse>("/matches/all");
}
