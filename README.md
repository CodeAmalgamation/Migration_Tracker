# NADC Migration Tracker

A runbook / playbook tracker for the NADC migration prod deployment (target: **Aug 15**).

- **Backend**: Spring Boot 3.5 + JPA. Defaults to an in-memory H2 database (zero setup) and seeds a few starter phases. Switch to Postgres for shared team use.
- **Frontend**: React (Vite) Kanban-style task board, grouped by status, filterable by phase.

## Quick start (solo, no Docker needed)

### 1. Backend

```bash
cd backend
mvn spring-boot:run
```

This runs on `http://localhost:8080` using the in-memory H2 database (`dev` profile, the default). Data resets every time you restart — fine for getting started, but you'll want Postgres once the team is using this for real (see below).

You can browse the H2 console at `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:tracker`, user `sa`, no password).

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Switching to shared Postgres (for team use)

1. Start Postgres via Docker:
   ```bash
   docker-compose up -d
   ```
2. Run the backend with the `postgres` profile:
   ```bash
   cd backend
   mvn spring-boot:run -Dspring-boot.run.profiles=postgres
   ```
3. Point teammates' frontend at the same backend host (edit `BASE_URL` in `frontend/src/api/client.js`), or deploy the backend somewhere reachable by the team (a shared VM, etc.) and have everyone point their frontend at that host.

## Opening in VS Code

1. Open the `nadc-migration-tracker/` folder (this whole thing, not just backend or frontend) in VS Code.
2. Install these extensions if you don't have them:
   - **Extension Pack for Java**
   - **Spring Boot Extension Pack**
   - **ES7+ React/Redux/React-Native snippets** (optional, just nice-to-have)
3. Use two integrated terminals (`` Ctrl+` ``, then split) — one for `backend`, one for `frontend`.

## Data model

- **Phase** — a stage of the migration (T-30 Days, T-7 Days, Cutover Window, Post-Validation, Rollback, etc.) Pre-seeded with starter phases relevant to a migration like this — edit `backend/src/main/resources/data.sql` to adjust.
- **Task** — a to-do item: title, category, owner, status (Not Started / In Progress / Blocked / Done), priority, target date, environment, notes, and an optional link to a Phase.
- **RunbookStep** — a more detailed, ordered step for the actual cutover window: exact command/script, expected output, rollback action, owner, status. (Entity + repository + controller are scaffolded; no frontend view for these yet — see "Next steps".)

## API reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/{id}` | Update a task |
| DELETE | `/api/tasks/{id}` | Delete a task |
| GET | `/api/phases` | List all phases |
| POST | `/api/phases` | Create a phase |
| GET | `/api/runbook-steps` | List all runbook steps |
| POST | `/api/runbook-steps` | Create a runbook step |

## Next steps (suggested order)

1. Get the vertical slice running end-to-end (Task board) — this is done for you.
2. Add a **Phase management** UI (create/edit/reorder phases) so you're not stuck with the seeded ones.
3. Add a **Runbook view**: an ordered, checklist-style view of `RunbookStep`s per phase, for the actual cutover day — this is where exact commands and rollback steps live.
4. Add filters to the task board (by owner, by category, by environment) once the task list grows.
5. Once stable, deploy the backend somewhere your team (and TCS contractors) can reach it, and switch to the `postgres` profile.
