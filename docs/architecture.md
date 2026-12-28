# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Keep route-specific API loading and item formatting in the capability components, with a shared card handling loading, empty, and error states accessibly.
- Logic tier decision: Keep request validation and business behavior in the OctoFit service; return deliberate 4xx responses for invalid or missing resources.
- Data tier decision: Enforce required fields and sensible constraints in Mongoose schemas, and preserve the existing idempotent, non-destructive seed strategy.
- Activity tracking approach: Validate activity input and existing user/team references, then derive points from submitted minutes and assign the occurrence time on creation.
- Team management approach: Validate the team name, mascot, and any submitted existing member IDs before creating a team.
- Leaderboard approach: Sum persisted activity points per team, sort totals descending, and assign 1-based ranks.
- Workout suggestions approach: Match a user's fitness goal (or latest activity when needed) to workout focus, explain the recommendation, and return a 4xx for an unknown email.

## Test plan

Run the targeted suites and builds after implementation. A data failure indicates schema/seed contract drift; an API failure indicates route or service behavior drift; a frontend failure indicates presentation/API state regressions; and a build failure indicates a TypeScript or bundling error.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
- API command: `npm run test:api --prefix octofit-tracker/backend`
- Frontend command: `npm test --prefix octofit-tracker/frontend`
- Backend build command: `npm run build --prefix octofit-tracker/backend`
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`

Baseline: after installing the locked dependencies, the backend suite had 8 failing tests (schema validation, API validation, leaderboard, and workout recommendations), and the frontend suite had 15 failing tests (placeholder cards).

Verified after implementation:

- `npm run test:data --prefix octofit-tracker/backend` — passed (5 tests).
- `npm run test:api --prefix octofit-tracker/backend` — passed (4 tests).
- `npm test --prefix octofit-tracker/frontend` — passed (15 tests).
- `npm run build --prefix octofit-tracker/backend` — passed.
- `npm run build --prefix octofit-tracker/frontend` — passed.
