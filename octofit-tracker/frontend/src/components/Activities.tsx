import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Activity = { _id?: string; type: string; minutes: number; points: number };

async function loadActivities() {
  const response = await getJson<{ activities: Activity[] }>('/api/activities');
  return response.activities.map((activity, index) => (
    <li key={activity._id ?? index}>{activity.type}: {activity.minutes} minutes, {activity.points} points</li>
  ));
}

export default function Activities() {
  return <CapabilityCard title="Activities" description="Track student activity minutes and points." emptyText="No activities yet." loadItems={loadActivities} />;
}
