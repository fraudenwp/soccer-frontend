"use client";

import { useEffect, useState } from "react";
import { deleteAllMatches, deleteMatch, deleteMatchesBulk, listMatches } from "src/actions/matches";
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

  // selection mode
  const [selecting, setSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  // bulk delete confirmation
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);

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

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectAll = () =>
    setSelectedIds(new Set(matches.map((m) => m.id)));

  const clearSelection = () => setSelectedIds(new Set());

  const exitSelecting = () => {
    setSelecting(false);
    clearSelection();
    setConfirmDeleteAll(false);
  };

  const deleteSelected = async () => {
    if (selectedIds.size === 0) return;
    setBulkDeleting(true);
    try {
      await deleteMatchesBulk([...selectedIds]);
    } catch (err) {
      console.error(err);
    } finally {
      setBulkDeleting(false);
      exitSelecting();
      fetchMatches();
    }
  };

  const deleteAll = async () => {
    setBulkDeleting(true);
    try {
      await deleteAllMatches();
    } catch (err) {
      console.error(err);
    } finally {
      setBulkDeleting(false);
      setConfirmDeleteAll(false);
      fetchMatches();
    }
  };

  const allSelected = matches.length > 0 && selectedIds.size === matches.length;

  return (
    <section className="bg-gray-950 px-6 py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* ── Header ── */}
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-white">Son Maçlar</h2>

          {selecting ? (
            /* Selection mode toolbar */
            <div className="flex items-center gap-2">
              <button
                onClick={allSelected ? clearSelection : selectAll}
                className="rounded-lg border border-gray-700 px-3 py-1 text-xs text-gray-400 transition-colors hover:text-white"
              >
                {allSelected ? "Hiçbirini Seçme" : "Tümünü Seç"}
              </button>
              {selectedIds.size > 0 && (
                <button
                  onClick={deleteSelected}
                  disabled={bulkDeleting}
                  className="rounded-lg border border-red-700 bg-red-900/30 px-3 py-1 text-xs font-medium text-red-400 transition-colors hover:bg-red-900/60 hover:text-red-300 disabled:opacity-50"
                >
                  {bulkDeleting ? "Siliniyor…" : `Seçilenleri Sil (${selectedIds.size})`}
                </button>
              )}
              <button
                onClick={exitSelecting}
                disabled={bulkDeleting}
                className="rounded-lg border border-gray-700 px-3 py-1 text-xs text-gray-400 transition-colors hover:text-white"
              >
                İptal
              </button>
            </div>
          ) : (
            /* Normal mode toolbar */
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">{matches.length} maç</span>
              <button
                onClick={fetchMatches}
                disabled={loading}
                className="rounded-lg border border-gray-700 px-3 py-1 text-xs text-gray-400 transition-colors hover:text-white disabled:opacity-40"
              >
                {loading ? "Yükleniyor…" : "Yenile"}
              </button>
              {matches.length > 0 && (
                <>
                  <button
                    onClick={() => setSelecting(true)}
                    className="rounded-lg border border-gray-700 px-3 py-1 text-xs text-gray-400 transition-colors hover:text-white"
                  >
                    Seç
                  </button>
                  {confirmDeleteAll ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">Tümü silinsin mi?</span>
                      <button
                        onClick={deleteAll}
                        disabled={bulkDeleting}
                        className="rounded px-2 py-0.5 text-xs font-medium bg-red-600 text-white hover:bg-red-500 disabled:opacity-50"
                      >
                        {bulkDeleting ? "Siliniyor…" : "Evet"}
                      </button>
                      <button
                        onClick={() => setConfirmDeleteAll(false)}
                        disabled={bulkDeleting}
                        className="rounded px-2 py-0.5 text-xs font-medium text-gray-400 hover:text-white"
                      >
                        İptal
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteAll(true)}
                      className="rounded-lg border border-red-900 px-3 py-1 text-xs text-red-500 transition-colors hover:border-red-700 hover:text-red-400"
                    >
                      Hepsini Sil
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* ── List ── */}
        {loading && matches.length === 0 ? (
          <LoadingState />
        ) : matches.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-3">
            {matches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                onDeleted={fetchMatches}
                selecting={selecting}
                selected={selectedIds.has(match.id)}
                onToggleSelect={() => toggleSelect(match.id)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ── MatchCard ─────────────────────────────────────────────────────────────────

interface MatchCardProps {
  match: MatchListItem;
  onDeleted: () => void;
  selecting: boolean;
  selected: boolean;
  onToggleSelect: () => void;
}

function MatchCard({ match, onDeleted, selecting, selected, onToggleSelect }: MatchCardProps) {
  const statusLabel =
    STATUS_LABELS[match.status] ?? match.status;
  const statusColor =
    STATUS_COLORS[match.status] ?? "bg-gray-800 text-gray-400 border-gray-700";

  return (
    <div
      className={`rounded-xl border bg-gray-900 p-5 transition-colors ${
        selecting && selected
          ? "border-blue-600"
          : "border-gray-800"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        {/* Checkbox (selection mode) */}
        {selecting && (
          <button
            onClick={onToggleSelect}
            className="mt-0.5 shrink-0"
            aria-label="Seç"
          >
            <span
              className={`flex h-4 w-4 items-center justify-center rounded border text-xs ${
                selected
                  ? "border-blue-500 bg-blue-600 text-white"
                  : "border-gray-600"
              }`}
            >
              {selected && "✓"}
            </span>
          </button>
        )}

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
          {!selecting && (
            <DeleteMatchButton matchId={match.id} onDeleted={onDeleted} />
          )}
        </div>
      </div>

      {/* Prediction Row */}
      {match.latest_prediction && (
        <div className="mt-4 border-t border-gray-800 pt-4">
          <PredictionSummary prediction={match.latest_prediction} />
        </div>
      )}

      {/* Analysis Row */}
      {match.latest_analysis && (
        <div className="mt-3">
          <AnalysisSummary analysis={match.latest_analysis} />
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

function AnalysisSummary({
  analysis,
}: {
  analysis: NonNullable<MatchListItem["latest_analysis"]>;
}) {
  const CONFIDENCE_COLORS: Record<string, string> = {
    "Yüksek": "text-emerald-400",
    "Orta": "text-yellow-400",
    "Düşük": "text-red-400",
  };

  return (
    <div className="space-y-2">
      {/* Final Pick */}
      {analysis.final_pick_pick && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-500">Öneri:</span>
          <span className="rounded bg-gray-800 px-2 py-0.5 text-xs font-medium text-white">
            {analysis.final_pick_market} — {analysis.final_pick_pick}
          </span>
          {!analysis.final_pick_recommended && (
            <span className="rounded bg-red-900/40 px-2 py-0.5 text-xs text-red-400">
              Oynanmaz
            </span>
          )}
          {analysis.final_pick_reasoning && (
            <span className="text-xs text-gray-500 italic">
              {analysis.final_pick_reasoning}
            </span>
          )}
        </div>
      )}

      {/* Bets */}
      {analysis.bets.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {analysis.bets.map((bet, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 rounded border border-gray-700 bg-gray-800/50 px-2 py-0.5 text-xs"
            >
              <span className="text-gray-300">{bet.market}</span>
              <span className="font-medium text-white">{bet.pick}</span>
              <span className={CONFIDENCE_COLORS[bet.confidence] ?? "text-gray-400"}>
                {bet.confidence}
              </span>
            </span>
          ))}
        </div>
      )}

      {/* Summary */}
      {analysis.summary && (
        <p className="text-xs leading-relaxed text-gray-500">{analysis.summary}</p>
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
