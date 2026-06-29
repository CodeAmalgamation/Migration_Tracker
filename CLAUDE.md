# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

do not ask permission for bash commands

## Commands

### Backend (Spring Boot, Java 17)
```bash
cd backend
mvn spring-boot:run                                        # dev profile (H2 in-memory, default)
mvn spring-boot:run -Dspring-boot.run.profiles=prod       # prod profile (Oracle)
mvn test                                                   # run tests
mvn test -Dtest=ClassName#methodName                      # run a single test
mvn package -DskipTests                                   # build fat JAR (also runs npm build)
mvn package -DskipTests -Dexec.skip=true                  # build JAR without frontend build
```

Maven is at `~/Library/apache-maven-3.9.6/bin/mvn`. Java 17: `JAVA_HOME=$(/usr/libexec/java_home -v 17)`.

H2 console (dev only): `http://localhost:8080/h2-console` — JDBC URL `jdbc:h2:mem:tracker`, user `sa`, no password.

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev      # http://localhost:5173 (proxies /api → localhost:8080)
npm run build    # outputs to ../backend/src/main/resources/static/ (bundled into JAR)
```

## Architecture

Two-process during development; single-JAR for production.

**Backend** (`backend/`) — Spring Boot 3.5, Spring Data JPA. Controllers call repositories and services directly. Bean validation via `@Valid`. Key packages:
- `controller/` — REST endpoints (Task, Admin, Auth, UserAdmin)
- `service/` — TaskService (CRUD + depth enforcement), TemplateService (upload/reset/export)
- `model/` — Task (self-referential, ManyToMany dependencies), User, Role, TaskStatus, TaskPriority
- `security/` — JWT filter, provider, SecurityConfig
- `config/` — CorsConfig (dev), WebConfig (SPA fallback for prod JAR)
- `exception/` — GlobalExceptionHandler, BusinessException

**Frontend** (`frontend/`) — React 18 + Vite + Tailwind CSS dark theme. All API calls go through `src/api/client.js` which exports `authApi`, `taskApi`, `adminApi`, `userApi`. Vite proxies `/api` to `localhost:8080` in dev. `TrackerPage.jsx` owns all state.

**Data model:**
- `Task` — self-referential parent/subtasks (max 3 levels deep), ManyToMany `task_dependencies`
- `User` — username, bcrypt password, `Role` (ADMIN/PRIVILEGED/VIEWER), active flag
- Task statuses: `NOT_STARTED`, `IN_PROGRESS`, `BLOCKED`, `COMPLETED`, `SKIPPED`
- Task priorities: `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`
- Environments stored as comma-separated VARCHAR via `StringListConverter`

**Profiles:**
- `dev` (default): H2 in-memory, Flyway from `classpath:db/migration`. Resets on restart.
- `prod`: Oracle via env vars, Flyway from `classpath:db/oracle` (Oracle 12c+ DDL).

**API endpoints:**
```
POST   /api/auth/login
GET    /api/tasks?phase=X&environment=Y
GET    /api/tasks/{id}
GET    /api/tasks/phase1-status
POST   /api/tasks                        (ADMIN, PRIVILEGED)
PUT    /api/tasks/{id}                   (ADMIN, PRIVILEGED)
DELETE /api/tasks/{id}                   (ADMIN)
POST   /api/admin/upload                 (ADMIN) — multipart JSON/YAML template
DELETE /api/admin/reset                  (ADMIN)
POST   /api/admin/reset-reload           (ADMIN)
GET    /api/admin/export                 (ADMIN)
GET    /api/admin/users                  (ADMIN)
POST   /api/admin/users                  (ADMIN)
PUT    /api/admin/users/{id}             (ADMIN)
```

**SPA routing:** `WebConfig.java` registers a resource handler that falls back to `index.html` for any path that doesn't resolve to a static file. This lets React Router handle client-side navigation when the app is served from the JAR.

**JWT:** Secret via `NADC_JWT_SECRET` env var (base64-encoded HS384 key). 8-hour expiry. Default dev secret is hardcoded in `application.yml`.

**Guard rails in UserAdminController:** Cannot deactivate/downgrade the last active admin. Cannot modify your own role or deactivate yourself.
