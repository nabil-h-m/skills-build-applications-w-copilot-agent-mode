import { Types } from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

type Input = Record<string, unknown>;

function isInput(value: unknown): value is Input {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function badRequest(message: string): never {
  throw Object.assign(new Error(message), { status: 400 });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isInput(input)) badRequest('Activity details are required');
  const { userId, teamId, type, minutes } = input;
  if (
    typeof userId !== 'string' ||
    !Types.ObjectId.isValid(userId) ||
    typeof teamId !== 'string' ||
    !Types.ObjectId.isValid(teamId) ||
    typeof type !== 'string' ||
    type.trim().length === 0 ||
    typeof minutes !== 'number' ||
    !Number.isFinite(minutes) ||
    minutes < 1
  ) {
    badRequest('Activity requires valid userId, teamId, type, and positive minutes');
  }

  const [userExists, teamExists] = await Promise.all([
    User.exists({ _id: userId }),
    Team.exists({ _id: teamId }),
  ]);
  if (!userExists || !teamExists) badRequest('Activity user and team must exist');

  return Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isInput(input)) badRequest('Team details are required');
  const { name, mascot } = input;
  const members = input.members ?? [];
  if (
    typeof name !== 'string' ||
    name.trim().length === 0 ||
    typeof mascot !== 'string' ||
    mascot.trim().length === 0 ||
    !Array.isArray(members) ||
    !members.every((member): member is string =>
      typeof member === 'string' && Types.ObjectId.isValid(member),
    )
  ) {
    badRequest('Team requires a name, mascot, and valid member IDs');
  }

  if (members.length > 0) {
    const existingMembers = await User.countDocuments({ _id: { $in: members } });
    if (existingMembers !== members.length) badRequest('All team members must exist');
  }

  return Team.create({ name: name.trim(), mascot: mascot.trim(), members });
}

export async function getLeaderboard() {
  const [teams, activityTotals] = await Promise.all([
    Team.find().select('_id name').lean(),
    Activity.aggregate<{ _id: Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const totalsByTeam = new Map(activityTotals.map(({ _id, totalPoints }) => [String(_id), totalPoints]));
  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totalsByTeam.get(String(team._id)) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((team, index) => ({ ...team, rank: index + 1 }));
}

function focusForActivity(type: string): string | undefined {
  const normalizedType = type.toLowerCase();
  if (normalizedType === 'strength') return 'strength';
  if (normalizedType === 'yoga' || normalizedType === 'stretch') return 'mobility';
  if (['run', 'walk', 'cycle', 'swim', 'cardio'].includes(normalizedType)) return 'endurance';
  return undefined;
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim().toLowerCase() }).lean();
  if (!user) throw Object.assign(new Error('User not found'), { status: 404 });

  const [workouts, latestActivity] = await Promise.all([
    Workout.find().lean(),
    Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean(),
  ]);
  const goalFocus = user.fitnessGoal.toLowerCase();
  const activityFocus = latestActivity ? focusForActivity(latestActivity.type) : undefined;
  const hasGoalMatch = workouts.some((workout) => workout.focus.toLowerCase() === goalFocus);
  const hasActivityMatch = activityFocus
    ? workouts.some((workout) => workout.focus.toLowerCase() === activityFocus)
    : false;
  const focus = hasGoalMatch ? goalFocus : hasActivityMatch ? activityFocus : goalFocus;
  const reason = hasGoalMatch
    ? `Recommended because it matches your ${goalFocus} fitness goal.`
    : hasActivityMatch && latestActivity
      ? `Recommended based on your recent ${latestActivity.type} activity.`
      : `Recommended to support your ${goalFocus} fitness goal.`;

  return workouts
    .sort((left, right) => Number(right.focus.toLowerCase() === focus) - Number(left.focus.toLowerCase() === focus))
    .map((workout) => ({ ...workout, reason }));
}

export { User };
