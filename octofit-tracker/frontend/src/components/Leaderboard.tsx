import { CapabilityCard } from './CapabilityCard.js';

import { getJson } from '../api/client.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

async function loadLeaderboard() {
  const response = await getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard');
  return response.leaderboard.map((entry) => (
    <li key={entry.rank}>#{entry.rank} {entry.teamName}: {entry.totalPoints} points</li>
  ));
}

export default function Leaderboard() {
  return <CapabilityCard title="Leaderboard" description="Compare team point totals." emptyText="No leaderboard rankings yet." loadItems={loadLeaderboard} />;
}
