// ── Teams & Health ────────────────────────────────────────────────────────────

export interface TeamInfo {
  team_id: number;
  name: string;
}

export interface TeamsResponse {
  count: number;
  teams: TeamInfo[];
}

export interface HealthResponse {
  status: string;
  models_loaded: boolean;
  active_teams: number;
}

// ── Prediction ────────────────────────────────────────────────────────────────

export interface PredictRequest {
  home_team_id: number;
  away_team_id: number;
}

export interface PredictResponse {
  home_team_id: number;
  away_team_id: number;
  p_home_win: number;
  p_draw: number;
  p_away_win: number;
  home_goals: number;
  away_goals: number;
  p_over_2_5: number;
  features_used: Record<string, number>;
}

// ── Betting Analysis ──────────────────────────────────────────────────────────

export type ModelChoice =
  | "qwen/qwen3.6-plus-preview:free"
  | "google/gemini-2.5-flash"
  | "google/gemini-2.5-pro"
  | "anthropic/claude-sonnet-4.6"
  | "anthropic/claude-opus-4.6"
  | "openai/gpt-4o"
  | "openai/o3";

export interface AnalyzeRequest {
  home_team_id: number;
  away_team_id: number;
  model?: ModelChoice;
}

export type ConfidenceLevel = "Düşük" | "Orta" | "Yüksek";

export interface BetRecommendation {
  market: string;
  pick: string;
  confidence: ConfidenceLevel;
  reasoning: string;
}

export interface FinalPick {
  recommended: boolean;
  market: string | null;
  pick: string | null;
  reasoning: string;
}

export interface AnalyzeResponse {
  home_team: string;
  away_team: string;
  prediction: PredictResponse;
  bets: BetRecommendation[];
  final_pick: FinalPick;
  summary: string;
}

// ── Match Management ──────────────────────────────────────────────────────────

export interface MatchCreate {
  home_team_id: number;
  away_team_id: number;
  match_date?: string;
  league?: string;
}

export interface MatchResultUpdate {
  home_score: number;
  away_score: number;
}

export interface PredictionRecord {
  id: number;
  p_home_win: number;
  p_draw: number;
  p_away_win: number;
  home_goals: number;
  away_goals: number;
  p_over_2_5: number;
  is_correct: boolean | null;
  created_at: string;
}

export interface AnalysisRecord {
  id: number;
  prediction_id: number;
  llm_model: string;
  bets: BetRecommendation[];
  final_pick_market: string | null;
  final_pick_pick: string | null;
  final_pick_recommended: boolean;
  final_pick_reasoning: string;
  summary: string;
  created_at: string;
}

export interface MatchListItem {
  id: number;
  home_team_id: number;
  away_team_id: number;
  home_team_name: string;
  away_team_name: string;
  match_date: string | null;
  league: string | null;
  status: string;
  home_score: number | null;
  away_score: number | null;
  actual_result: string | null;
  prediction_count: number;
  latest_prediction: PredictionRecord | null;
  latest_analysis: AnalysisRecord | null;
  created_at: string;
}

export interface DeleteMatchResponse {
  match_id: number;
  deleted_predictions: number;
  deleted_analyses: number;
}

export interface BulkDeleteRequest {
  ids: number[];
}

export interface BulkDeleteResponse {
  deleted_matches: number;
  deleted_predictions: number;
  deleted_analyses: number;
}

export interface MatchDetail {
  id: number;
  home_team_id: number;
  away_team_id: number;
  home_team_name: string;
  away_team_name: string;
  match_date: string | null;
  league: string | null;
  status: string;
  home_score: number | null;
  away_score: number | null;
  actual_result: string | null;
  predictions: PredictionRecord[];
  analyses: AnalysisRecord[];
  created_at: string;
}
