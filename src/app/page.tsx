import { checkHealth } from "src/actions/health";
import { listMatches } from "src/actions/matches";
import { HeroSection } from "src/sections/HeroSection";
import { MatchListSection } from "src/sections/MatchListSection";
import { PredictionSection } from "src/sections/PredictionSection";
import { TasksSection } from "src/sections/TasksSection";
import type { HealthResponse, MatchListItem } from "src/types/api";

export default async function Home() {
  const [healthResult, matchesResult] = await Promise.allSettled([
    checkHealth(),
    listMatches(),
  ]);

  const health: HealthResponse | null =
    healthResult.status === "fulfilled" ? healthResult.value : null;
  const matches: MatchListItem[] =
    matchesResult.status === "fulfilled" ? matchesResult.value : [];

  return (
    <main className="min-h-screen bg-gray-950">
      <HeroSection health={health} />
      <PredictionSection />
      <TasksSection />
      <MatchListSection matches={matches} />
    </main>
  );
}

