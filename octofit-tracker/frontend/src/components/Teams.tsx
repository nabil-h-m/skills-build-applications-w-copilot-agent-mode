import { CapabilityCard } from './CapabilityCard.js';

import { getJson } from '../api/client.js';

type Team = { name: string; mascot: string; members: string[] };

async function loadTeams() {
  const response = await getJson<{ teams: Team[] }>('/api/teams');
  return response.teams.map((team) => (
    <li key={team.name}>{team.name} ({team.mascot}) - {team.members.length} members</li>
  ));
}

export default function Teams() {
  return <CapabilityCard title="Teams" description="Manage teams and members." emptyText="No teams yet." loadItems={loadTeams} />;
}
