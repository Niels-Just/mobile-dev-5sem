# Agent rules: CarBay

Rules for any AI agent (Claude Code, Copilot agent mode, Cursor, Gemini CLI) and
for humans working in this repository. The course AI policy requires this file,
and CI fails without it. `CLAUDE.md` only points here.

## The app

CarBay is a car rental app in React Native with Expo and TypeScript (strict).
Users search for a car near a place and period, compare cars, and book one. The
backend is PocketBase. See `../README.md` for the course case.

Decided after the user test (design document 4.2, finding U1): booking must
need **no account**. A guest gives name, email, phone and driver age at the
booking, and an account is optional; it only saves details and booking history.
Until that change is merged, main still asks for a login at booking. Do not add
new places where an account is required.

## Expo: check the docs, not your memory

Expo ships breaking changes every SDK release. Before writing code that touches
an Expo or React Native API:

1. Read the major version of `expo` in `package.json` (SDK 57 at the time of
   writing).
2. Read the matching docs: `https://docs.expo.dev/versions/v<major>.0.0/`.
3. For anything else, start at https://docs.expo.dev/llms.txt.

Add packages with `npx expo install <package>`, never `npm install`, so the
version fits the SDK. Prefer an Expo module the app already uses over a new
dependency.

## Architecture

Navigation is **React Navigation 7**, not Expo Router. There is no `src/app/`.

| Folder            | Owns                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| `src/screens/`    | One folder per screen. UI only: data comes from hooks and contexts.                                     |
| `src/components/` | Shared UI parts, one folder each.                                                                       |
| `src/hooks/`      | One hook per data need (loading, error and data in one place).                                          |
| `src/context/`    | App-wide state: who is logged in (`AuthContext`), online or offline (`NetworkContext`).                 |
| `src/navigation/` | `RootNavigator` (stack), `MainTabs` (the three tabs), route types in `types.ts`.                        |
| `src/api/`        | **The only place that talks to the backend.** See `src/api/README.md`.                                  |
| `src/theme/`      | Colours, spacing, typography and shadows. Import from `src/theme`, never write a colour or size inline. |

Rules for the API layer:

- Nothing outside `src/api/` imports `pocketbase`, names a collection or reads an
  HTTP status. Screens import `api` from `src/api` and nothing else.
- `contract.ts` defines what can be asked. `backend/` and `fixtures/` both
  implement it. A new query goes in the contract first, then in both.
- Errors reach the UI as `ApiError` with a message a user can read.

## Conventions

- Each screen and component has its styles in a `.styles.ts` file next to it.
- Every file starts with a short comment on what it is for and why.
- Text in the app is short, plain English, and tells the user what to do next.
  Text sizes come from `src/theme/typography.ts`.
- Names: components and screens in PascalCase, hooks start with `use`.

## Definition of done

Run these from `car-rental-app/` before you say a task is done. CI runs the same
checks on every pull request and blocks the merge if one fails.

```bash
npx tsc --noEmit          # types
npx eslint . --max-warnings=0
npx prettier --check .
npx jest                  # all tests pass
```

- New behaviour comes with a test in `__tests__/` that fails without the change.
- Tests mock `api`, never PocketBase. A mocked test does **not** prove that an
  outside service works: try the change in the app on a phone or emulator too,
  and say in the pull request what was tried and what was not (no iPhone, for
  example).

## Working rules

- **Do only the task.** Do not add features, screens or filters nobody asked
  for. If something else looks wrong, say so instead of building it.
- **Never commit to main.** Work on a branch and open a pull request. AI code
  enters main only through a pull request that has tests, passes CI and is
  reviewed by a teammate who did not prompt it.
- **Log it.** Every significant AI interaction goes in the AI dossier (tool,
  task, prompt or link, how it was checked, what was kept). Output that was
  wrong goes in the failure log.
- **The server is shared.** Do not change PocketBase rules, collections or data
  yourself, and never ask for admin access. Write what needs to change in the
  pull request; the team member who hosts the server makes the change.
- **No secrets in the repo.** No passwords, tokens or keys. gitleaks scans
  every pull request.
- **Personal data stays out of AI tools.** No names, recordings or transcripts
  from interviews or user tests that can identify a person.

## Lessons from our failure log

Each rule above comes from a mistake that happened in this project. The full
entries are in the AI dossier.

| Lesson                                                    | Failure                                                                   |
| --------------------------------------------------------- | ------------------------------------------------------------------------- |
| Check that an outside service still exists and works      | The address search was built on DAWA, which closed the same day (FL-6)    |
| Mocked tests are not enough for outside services          | The Photon address fix passed all tests and failed on a real phone (FL-7) |
| Do only the task                                          | Half-finished search and filters were added unasked (FL-4)                |
| Give precise prompts with the expected behaviour          | A vague prompt made the search rewrite itself in a loop (FL-5)            |
| Check a fix against the user's real goal, not the symptom | The first fix for U1 still made guests create an account (FL-8)           |
