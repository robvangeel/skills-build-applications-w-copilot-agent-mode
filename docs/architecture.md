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

Record your plan here before editing code.

- Presentation tier decision: Keep route-specific React components in `octofit-tracker/frontend/src/components`, use `src/api/client.ts` and `getJson` for every API request, and render accessible loading, success, empty, and error states. Use relative `/api` URLs so Vite's proxy keeps the Express port private.
- Logic tier decision: Keep Express routes thin and put validation and business behavior in explicit functions in `octofitService.ts`. Return a `400` for malformed or missing input, a `404` for unknown users or referenced records, and avoid database cast errors reaching the client as `500` responses.
- Data tier decision: Define required Mongoose fields and references in the model schemas, keep MongoDB on port `27017`, and seed stable demo records with upserts. Seeding must preserve unrelated application data and move the Mona demo user's membership away from an existing team when her seed team changes.
- Activity tracking approach: Validate `userId`, `teamId`, `type`, and `minutes` before writing. Both IDs must be valid ObjectIds and must identify existing records; store the validated user/team references, set `points` equal to the activity minutes for the seeded 1-point-per-minute scoring rule, and set `occurredAt` to the creation time. Invalid references must return a 4xx response and must not create an activity.
- Team management approach: Require a non-empty `name`; also validate the data-tier `mascot` requirement and normalize submitted member ObjectIds before creating the team. Update the response and list shape to preserve `name`, `mascot`, and `members`, without adding authentication.
- Leaderboard approach: Aggregate `Activity.points` by team, join each team name, sort descending by `totalPoints`, and assign 1-based ranks in returned order. Preserve deterministic team ordering when totals tie.
- Workout suggestions approach: Decode and look up the user by email, return `404` when no user exists, and derive the first suggestion from the user's fitness goal or most recent/repeated activity type. Return workout records with a `reason` that names the matching goal or activity.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - A failure means a Mongoose schema or seed step is incomplete: required fields are missing, model references are wrong, demo records are not stable, sentinel data was deleted, or Mona's team membership was not reconciled.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - A failure means route/service behavior does not meet the contract: activities or teams are not validated, 4xx cases become `500`s, leaderboard aggregation/ranking is wrong, or workout lookup/personalization is incomplete.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - A failure means a route or presentation state is wrong: API data is not rendered, the shared client is bypassed, or loading, empty, success, and error feedback are inaccessible or missing.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - A failure means TypeScript types or module compilation are invalid in the Express, Mongoose, route, or service implementation.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - A failure means React, Router, API client, or TypeScript code does not compile or the Vite production bundle cannot be created.

Run the data contract first, then the API contract, then the frontend contract. Use the backend and frontend builds after targeted tests pass. If an API test fails, inspect the failing route and service before changing the frontend, and if a frontend test fails, verify the API response shape and shared client first.
