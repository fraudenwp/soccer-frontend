"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  triggerFetchDaily,
  triggerFetchDailySync,
  triggerFetchWeek,
  type TaskResultResponse,
  type TaskRunResponse,
  type WeeklyFetchResponse,
} from "src/actions/tasks";

// ── Types ─────────────────────────────────────────────────────────────────────

type TaskStatus = "idle" | "loading" | "success" | "error";

type TaskResult =
  | { kind: "async"; data: TaskRunResponse }
  | { kind: "weekly"; data: WeeklyFetchResponse }
  | { kind: "sync"; data: TaskResultResponse };

// ── TasksSection ──────────────────────────────────────────────────────────────

export function TasksSection() {
  return (
    <section className="border-t border-gray-800 bg-gray-950 px-6 py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        <h2 className="text-xl font-semibold text-white">Görev Tetikle</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <FetchDailyCard />
          <FetchWeekCard />
          <FetchDailySyncCard />
        </div>
      </div>
    </section>
  );
}

// ── FetchDailyCard ────────────────────────────────────────────────────────────

function FetchDailyCard() {
  const [date, setDate] = useState("");
  const [status, setStatus] = useState<TaskStatus>("idle");
  const [result, setResult] = useState<TaskResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const run = async () => {
    setStatus("loading");
    setError(null);
    setResult(null);
    try {
      const formatted = toBackendDate(date);
      const data = await triggerFetchDaily(formatted || undefined);
      setResult({ kind: "async", data });
      setStatus("success");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Hata oluştu");
      setStatus("error");
    }
  };

  return (
    <TaskCard
      title="Günlük Fetch"
      description="Seçili gün maçlarını kuyruğa gönderir (async)."
      status={status}
      error={error}
      onRun={run}
      runLabel="Kuyruğa Gönder"
    >
      <DateInput value={date} onChange={setDate} />
      {result?.kind === "async" && (
        <AsyncResult result={result.data} />
      )}
    </TaskCard>
  );
}

// ── FetchWeekCard ─────────────────────────────────────────────────────────────

function FetchWeekCard() {
  const [days, setDays] = useState(7);
  const [status, setStatus] = useState<TaskStatus>("idle");
  const [result, setResult] = useState<TaskResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const run = async () => {
    setStatus("loading");
    setError(null);
    setResult(null);
    try {
      const data = await triggerFetchWeek(days);
      setResult({ kind: "weekly", data });
      setStatus("success");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Hata oluştu");
      setStatus("error");
    }
  };

  return (
    <TaskCard
      title="Haftalık Fetch"
      description="Son N günün maçlarını sırayla kuyruğa gönderir."
      status={status}
      error={error}
      onRun={run}
      runLabel="Kuyruğa Gönder"
    >
      <div className="space-y-1">
        <label className="text-xs text-gray-500">Gün sayısı</label>
        <input
          type="number"
          min={1}
          max={30}
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
        />
      </div>
      {result?.kind === "weekly" && (
        <p className="text-xs text-emerald-400">
          {result.data.queued_dates.length} gün kuyruğa eklendi.
        </p>
      )}
    </TaskCard>
  );
}

// ── FetchDailySyncCard ────────────────────────────────────────────────────────

function FetchDailySyncCard() {
  const [date, setDate] = useState("");
  const [status, setStatus] = useState<TaskStatus>("idle");
  const [result, setResult] = useState<TaskResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const run = async () => {
    setStatus("loading");
    setError(null);
    setResult(null);
    try {
      const formatted = toBackendDate(date);
      const data = await triggerFetchDailySync(formatted || undefined);
      setResult({ kind: "sync", data });
      setStatus("success");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Hata oluştu");
      setStatus("error");
    }
  };

  return (
    <TaskCard
      title="Günlük Fetch (Sync)"
      description="Task tamamlanana kadar bekler, sonucu gösterir (maks 120s)."
      status={status}
      error={error}
      onRun={run}
      runLabel="Çalıştır & Bekle"
    >
      <DateInput value={date} onChange={setDate} />
      {result?.kind === "sync" && <SyncResult result={result.data} />}
    </TaskCard>
  );
}

// ── TaskCard shell ────────────────────────────────────────────────────────────

interface TaskCardProps {
  title: string;
  description: string;
  status: TaskStatus;
  error: string | null;
  onRun: () => void;
  runLabel: string;
  children: React.ReactNode;
}

function TaskCard({
  title,
  description,
  status,
  error,
  onRun,
  runLabel,
  children,
}: TaskCardProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-gray-800 bg-gray-900 p-5">
      <div>
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <p className="mt-0.5 text-xs leading-relaxed text-gray-500">
          {description}
        </p>
      </div>

      <div className="flex flex-1 flex-col gap-3">{children}</div>

      <button
        onClick={onRun}
        disabled={status === "loading"}
        className="mt-auto flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === "loading" ? (
          <>
            <Spinner />
            Çalışıyor…
          </>
        ) : (
          runLabel
        )}
      </button>

      {status === "success" && (
        <p className="text-center text-xs text-emerald-400">Başarılı</p>
      )}
      {error && (
        <p className="rounded bg-red-950 px-2 py-1 text-center text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function DateInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-gray-500">Tarih (boş = bugün)</label>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
      />
    </div>
  );
}

function AsyncResult({ result }: { result: TaskRunResponse }) {
  return (
    <div className="space-y-1 rounded-lg bg-gray-950 p-3 text-xs text-gray-400">
      <div>
        <span className="text-gray-600">task_id: </span>
        <span className="break-all font-mono text-gray-300">
          {result.task_id}
        </span>
      </div>
      <div>
        <span className="text-gray-600">tarih: </span>
        {result.date}
      </div>
    </div>
  );
}

function SyncResult({ result }: { result: TaskResultResponse }) {
  return (
    <div className="grid grid-cols-3 gap-2 rounded-lg bg-gray-950 p-3 text-center text-xs">
      <div>
        <div className="font-bold text-emerald-400">{result.processed}</div>
        <div className="text-gray-600">İşlendi</div>
      </div>
      <div>
        <div className="font-bold text-yellow-400">{result.skipped}</div>
        <div className="text-gray-600">Atlandı</div>
      </div>
      <div>
        <div className="font-bold text-red-400">{result.errors}</div>
        <div className="text-gray-600">Hata</div>
      </div>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Convert HTML date input value (YYYY-MM-DD) → backend format (DD/MM/YYYY) */
function toBackendDate(htmlDate: string): string {
  if (!htmlDate) return "";
  const [y, m, d] = htmlDate.split("-");
  return `${d}/${m}/${y}`;
}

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
