import type { HealthResponse } from "src/types/api";

interface Props {
  health: HealthResponse | null;
}

export function HeroSection({ health }: Props) {
  return (
    <section className="relative border-b border-gray-800 bg-gray-950 px-6 py-16 text-center">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-800 bg-emerald-950 px-3 py-1 text-xs font-medium text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          XGBoost · Süper Lig & Multi-League
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Soccer<span className="text-emerald-400">AI</span>
        </h1>

        <p className="mx-auto max-w-xl text-base text-gray-400">
          Makine öğrenmesi tabanlı maç tahminleri ve yapay zeka destekli
          bahis analizleri. ELO, form ve H2H verileriyle güçlendirilmiş.
        </p>

        {health && (
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-sm">
            <Stat
              label="Aktif Takım"
              value={String(health.active_teams)}
              active
            />
            <Stat
              label="Modeller"
              value={health.models_loaded ? "Yüklü" : "Bekleniyor"}
              active={health.models_loaded}
            />
            <Stat
              label="Durum"
              value={health.status === "ok" ? "Çevrimiçi" : health.status}
              active={health.status === "ok"}
            />
          </div>
        )}
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
  active,
}: {
  label: string;
  value: string;
  active: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5 text-gray-400">
      <span
        className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-400" : "bg-gray-600"}`}
      />
      <span className="text-gray-500">{label}:</span>
      <span className={active ? "text-white" : "text-gray-500"}>{value}</span>
    </div>
  );
}
