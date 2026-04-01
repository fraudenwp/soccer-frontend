import { apiGet } from "src/lib/api-client";
import type { TeamsResponse } from "src/types/api";

export function getTeams(): Promise<TeamsResponse> {
  return apiGet<TeamsResponse>("/teams");
}
