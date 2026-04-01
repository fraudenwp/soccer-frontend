"use client";

import { useEffect, useState } from "react";
import { listMatches } from "src/actions/matches";
import { DeleteMatchButton } from "src/components/DeleteMatchButton";
import type { MatchListItem } from "src/types/api";

// ── Constants ─────────────────────────────────────────────────────────────────

const STATUS_LABELS: Record<string, string> = {
  scheduled: "Planlandı",
  finished: "Bitti",
  live: "Canlı",
};

const STATUS_COLORS: Record<string, string> = {
  scheduled: "bg-blue-900 text-blue-300 border-blue-700",
  finished: "bg-gray-800 text-gray-400 border-gray-700",
  live: "bg-red-900 text-red-300 border-red-700",
};

const RESULT_COLORS: Record<string, string> = {
  home: "text-blue-400",
  draw: "text-yellow-400",
  away: "text-red-400",
};

// ── MatchListSection ──────────────────────────────────────────────────────────

export function MatchListSection() {
  const [matches, setMatches] = useState<MatchListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMatches = () => {
    setLoading(true);
    listMatches()
      .then(setMatches)
      .catch(() => setMatches([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  return (
    <section className="bg-gray-950 px-6 py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Son Maçlar</h2>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">{matches.length} maç</span>
            <button
              onClick={fetchMatches}
              disabled={loading}
              className="rounded-lg border border-gray-700 px-3 py-1 text-xs text-gray-400 transition-colors hover:text-white disabled:opacity-40"
            >
              {loading ? "Yükleniyor…" : "Yenile"}
            </button>
          </div>
        </div>

        {loading && matches.length === 0 ? (
          <LoadingState />
        ) : matches.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-3">
            {matches.map((match) => (
              <MatchCard key={match.id} match={match} onDeleted={fetchMatches} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ── MatchCard ─────────────────────────────────────────────────────────────────

function MatchCard({ match, onDeleted }: { match: MatchListItem; onDeleted: () => void }) {
  const statusLabel =
    STATUS_LABELS[match.status] ?? match.status;
  const statusColor =
    STATUS_COLORS[match.status] ?? "bg-gray-800 text-gray-400 border-gray-700";

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
      <div className="flex items-start justify-between gap-4">
        {/* Match Info */}
        <div className="min-w-0 flex-1 space-y-2">
          <MatchTeams match={match} />
          <MatchMeta match={match} />
        </div>

        {/* Right side: status badge + delete */}
        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusColor}`}
          >
            {statusLabel}
          </span>
          <DeleteMatchButton matchId={match.id} onDeleted={onDeleted} />
        </div>
      </div>

      {/* Prediction Row */}
      {match.latest_prediction && (
        <div className="mt-4 border-t border-gray-800 pt-4">
          <PredictionSummary prediction={match.latest_prediction} />
        </div>
      )}
    </div>
  );
}

function MatchTeams({ match }: { match: MatchListItem }) {
  const formatName = (name: string) =>
    name.replace(/_/g, " ");

  if (match.status === "finished" && match.home_score != null) {
    return (
      <div className="flex items-center gap-3 text-sm">
        <span className="font-medium text-white">
          {formatName(match.home_team_name)}
        </span>
        <span className="rounded bg-gray-800 px-2 py-0.5 font-mono font-bold text-white">
          {match.home_score} – {match.away_score}
        </span>
        <span className="font-medium text-white">
          {formatName(match.away_team_name)}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm font-medium text-white">
      <span>{formatName(match.home_team_name)}</span>
      <span className="text-gray-600">vs</span>
      <span>{formatName(match.away_team_name)}</span>
    </div>
  );
}

function MatchMeta({ match }: { match: MatchListItem }) {
  const date = match.match_date
    ? new Date(match.match_date).toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
      {match.league && <span>{match.league}</span>}
      {date && <span>{date}</span>}
      {match.prediction_count > 0 && (
        <span>{match.prediction_count} tahmin</span>
      )}
      {match.actual_result && (
        <span className={RESULT_COLORS[match.actual_result] ?? "text-gray-400"}>
          Sonuç:{" "}
          {match.actual_result === "home"
            ? "Ev Sahibi"
            : match.actual_result === "draw"
              ? "Beraberlik"
              : "Deplasman"}
        </span>
      )}
    </div>
  );
}

function PredictionSummary({
  prediction,
}: {
  prediction: NonNullable<MatchListItem["latest_prediction"]>;
}) {
  const outcomes = [
    { label: "1", value: prediction.p_home_win, color: "text-blue-400" },
    { label: "X", value: prediction.p_draw, color: "text-yellow-400" },
    { label: "2", value: prediction.p_away_win, color: "text-red-400" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-6">
      {outcomes.map((o) => (
        <div key={o.label} className="text-center">
          <div className={`text-sm font-semibold ${o.color}`}>
            {(o.value * 100).toFixed(0)}%
          </div>
          <div className="text-xs text-gray-600">{o.label}</div>
        </div>
      ))}
      <div className="text-center">
        <div className="text-sm font-semibold text-emerald-400">
          {(prediction.p_over_2_5 * 100).toFixed(0)}%
        </div>
        <div className="text-xs text-gray-600">Üst 2.5</div>
      </div>
      {prediction.is_correct !== null && (
        <div className="ml-auto">
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              prediction.is_correct
                ? "bg-emerald-900 text-emerald-300"
                : "bg-red-900 text-red-300"
            }`}
          >
            {prediction.is_correct ? "Doğru" : "Yanlış"}
          </span>
        </div>
      )}
    </div>
  );
}

// ── EmptyState / LoadingState ─────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-gray-800 py-12 text-center">
      <p className="text-sm text-gray-600">Henüz kayıtlı maç yok.</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="rounded-xl border border-dashed border-gray-800 py-12 text-center">
      <p className="text-sm text-gray-600">Yükleniyor…</p>
    </div>
  );
}
