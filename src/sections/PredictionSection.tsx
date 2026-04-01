"use client";

import { useEffect, useState } from "react";
import { analyzeMatch } from "src/actions/analyze";
import { predictMatch } from "src/actions/predict";
import { getTeams } from "src/actions/teams";
import type {
  AnalyzeResponse,
  BetRecommendation,
  ConfidenceLevel,
  FinalPick,
  PredictResponse,
  TeamInfo,
} from "src/types/api";

// ── Constants ─────────────────────────────────────────────────────────────────

const CONFIDENCE_COLORS: Record<ConfidenceLevel, string> = {
  Yüksek: "bg-emerald-900 text-emerald-300 border-emerald-700",
  Orta: "bg-yellow-900 text-yellow-300 border-yellow-700",
  Düşük: "bg-red-900 text-red-300 border-red-700",
};

// ── PredictionSection ─────────────────────────────────────────────────────────

export function PredictionSection() {
  const [teams, setTeams] = useState<TeamInfo[]>([]);
  const [homeId, setHomeId] = useState<number>(0);
  const [awayId, setAwayId] = useState<number>(0);
  const [prediction, setPrediction] = useState<PredictResponse | null>(null);
  const [analysis, setAnalysis] = useState<AnalyzeResponse | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getTeams()
      .then((res) => {
        setTeams(res.teams);
        setHomeId(res.teams[0]?.team_id ?? 0);
        setAwayId(res.teams[1]?.team_id ?? res.teams[0]?.team_id ?? 0);
      })
      .catch(() => setError("Takım listesi yüklenemedi."));
  }, []);

  const homeTeamName =
    teams.find((t) => t.team_id === homeId)?.name.replace(/_/g, " ") ?? "";
  const awayTeamName =
    teams.find((t) => t.team_id === awayId)?.name.replace(/_/g, " ") ?? "";

  const handlePredict = async () => {
    if (homeId === awayId) {
      setError("Ev sahibi ve deplasman takımı aynı olamaz.");
      return;
    }
    setIsPredicting(true);
    setError(null);
    setAnalysis(null);
    try {
      const result = await predictMatch({
        home_team_id: homeId,
        away_team_id: awayId,
      });
      setPrediction(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tahmin alınamadı.");
    } finally {
      setIsPredicting(false);
    }
  };

  const handleAnalyze = async () => {
    if (homeId === awayId) {
      setError("Ev sahibi ve deplasman takımı aynı olamaz.");
      return;
    }
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeMatch({
        home_team_id: homeId,
        away_team_id: awayId,
      });
      setAnalysis(result);
      setPrediction(result.prediction);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analiz alınamadı.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <section className="border-b border-gray-800 bg-gray-950 px-6 py-12">
      <div className="mx-auto max-w-3xl space-y-8">
        <h2 className="text-xl font-semibold text-white">Maç Tahmin Et</h2>

        {/* Team Selectors */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
          <TeamSelector
            label="Ev Sahibi"
            teams={teams}
            selectedId={homeId}
            onChange={setHomeId}
          />
          <div className="flex items-center justify-center pb-1 text-sm font-medium text-gray-500 sm:pb-3">
            vs
          </div>
          <TeamSelector
            label="Deplasman"
            teams={teams}
            selectedId={awayId}
            onChange={setAwayId}
          />
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handlePredict}
            disabled={isPredicting || isAnalyzing}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPredicting ? <Spinner /> : null}
            Tahmin Et
          </button>
          <button
            onClick={handleAnalyze}
            disabled={isPredicting || isAnalyzing}
            className="flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isAnalyzing ? <Spinner /> : null}
            AI Analiz
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-lg border border-red-800 bg-red-950 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Prediction Card */}
        {prediction && (
          <PredictionCard
            prediction={prediction}
            homeTeamName={homeTeamName}
            awayTeamName={awayTeamName}
          />
        )}

        {/* Analysis Card */}
        {analysis && <AnalysisCard analysis={analysis} />}
      </div>
    </section>
  );
}

// ── TeamSelector ──────────────────────────────────────────────────────────────

function TeamSelector({
  label,
  teams,
  selectedId,
  onChange,
}: {
  label: string;
  teams: TeamInfo[];
  selectedId: number;
  onChange: (id: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium uppercase tracking-widest text-gray-500">
        {label}
      </label>
      <select
        value={selectedId}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
      >
        {teams.map((team) => (
          <option key={team.team_id} value={team.team_id}>
            {team.name.replace(/_/g, " ")}
          </option>
        ))}
      </select>
    </div>
  );
}

// ── PredictionCard ────────────────────────────────────────────────────────────

function PredictionCard({
  prediction,
  homeTeamName,
  awayTeamName,
}: {
  prediction: PredictResponse;
  homeTeamName: string;
  awayTeamName: string;
}) {
  const outcomes = [
    {
      label: homeTeamName || "Ev Sahibi",
      value: prediction.p_home_win,
      color: "bg-blue-500",
      textColor: "text-blue-400",
    },
    {
      label: "Beraberlik",
      value: prediction.p_draw,
      color: "bg-yellow-500",
      textColor: "text-yellow-400",
    },
    {
      label: awayTeamName || "Deplasman",
      value: prediction.p_away_win,
      color: "bg-red-500",
      textColor: "text-red-400",
    },
  ];

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-6 space-y-6">
      <h3 className="text-sm font-medium uppercase tracking-widest text-gray-400">
        Tahmin Sonuçları
      </h3>

      {/* Probability Bars */}
      <div className="space-y-3">
        {outcomes.map((o) => (
          <div key={o.label} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-gray-300">{o.label}</span>
              <span className={`font-semibold ${o.textColor}`}>
                {(o.value * 100).toFixed(1)}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-800">
              <div
                className={`h-full rounded-full ${o.color} transition-all duration-500`}
                style={{ width: `${(o.value * 100).toFixed(1)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Goal Stats */}
      <div className="grid grid-cols-3 gap-4 rounded-lg border border-gray-800 bg-gray-950 p-4 text-center text-sm">
        <div>
          <div className="text-lg font-bold text-white">
            {prediction.home_goals.toFixed(2)}
          </div>
          <div className="text-xs text-gray-500">Ev Gol</div>
        </div>
        <div>
          <div className="text-lg font-bold text-emerald-400">
            {(prediction.p_over_2_5 * 100).toFixed(1)}%
          </div>
          <div className="text-xs text-gray-500">Üst 2.5</div>
        </div>
        <div>
          <div className="text-lg font-bold text-white">
            {prediction.away_goals.toFixed(2)}
          </div>
          <div className="text-xs text-gray-500">Dep Gol</div>
        </div>
      </div>
    </div>
  );
}

// ── AnalysisCard ──────────────────────────────────────────────────────────────

function AnalysisCard({ analysis }: { analysis: AnalyzeResponse }) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-6 space-y-6">
      <h3 className="text-sm font-medium uppercase tracking-widest text-gray-400">
        AI Bahis Analizi
      </h3>

      {/* Summary */}
      <p className="text-sm leading-relaxed text-gray-300">{analysis.summary}</p>

      {/* Final Pick */}
      {analysis.final_pick.recommended && (
        <FinalPickBadge finalPick={analysis.final_pick} />
      )}

      {/* Bet Recommendations */}
      <div className="space-y-3">
        {analysis.bets.map((bet: BetRecommendation, i: number) => (
          <BetCard key={i} bet={bet} />
        ))}
      </div>
    </div>
  );
}

function FinalPickBadge({ finalPick }: { finalPick: FinalPick }) {
  return (
    <div className="rounded-lg border border-emerald-800 bg-emerald-950 p-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        Önerilen Bahis
      </div>
      <div className="mt-2 text-base font-bold text-white">
        {finalPick.market} → {finalPick.pick}
      </div>
      <p className="mt-1 text-xs text-emerald-300">{finalPick.reasoning}</p>
    </div>
  );
}

function BetCard({ bet }: { bet: BetRecommendation }) {
  const colorClass =
    CONFIDENCE_COLORS[bet.confidence as ConfidenceLevel] ??
    "bg-gray-800 text-gray-300 border-gray-700";

  return (
    <div className="rounded-lg border border-gray-800 bg-gray-950 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-xs font-medium text-gray-500">{bet.market}</div>
          <div className="text-sm font-semibold text-white">{bet.pick}</div>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium ${colorClass}`}
        >
          {bet.confidence}
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-gray-400">
        {bet.reasoning}
      </p>
    </div>
  );
}

// ── Spinner ───────────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <svg
      className="h-4 w-4 animate-spin"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}
