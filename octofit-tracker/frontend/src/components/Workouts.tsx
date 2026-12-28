import { CapabilityCard } from './CapabilityCard.js';

import { getJson } from '../api/client.js';

type Workout = { title: string; focus: string; minutes: number; difficulty: string; reason: string };

async function loadWorkouts() {
  const response = await getJson<{ suggestions: Workout[] }>(
    `/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`,
  );
  return response.suggestions.map((workout, index) => (
    <li key={`${workout.title}-${index}`}>
      {workout.title} - {workout.focus}, {workout.minutes} minutes ({workout.difficulty}). {workout.reason}
    </li>
  ));
}

export default function Workouts() {
  return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." emptyText="No workout suggestions available." loadItems={loadWorkouts} />;
}
