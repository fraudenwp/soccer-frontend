import { checkHealth } from "src/actions/health";
import { HeroSection } from "src/sections/HeroSection";
import { MatchListSection } from "src/sections/MatchListSection";
import { PredictionSection } from "src/sections/PredictionSection";
import { TasksSection } from "src/sections/TasksSection";
import type { HealthResponse } from "src/types/api";

export default async function Home() {
  let health: HealthResponse | null = null;
  try {
    health = await checkHealth();
  } catch {
    // health endpoint is public, failure is non-critical
  }

  return (
    <main className="min-h-screen bg-gray-950">
      <HeroSection health={health} />
      <PredictionSection />
      <TasksSection />
      <MatchListSection />
    </main>
  );
}

