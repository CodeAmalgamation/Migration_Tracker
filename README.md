# NADC Migration Tracker

Internal runbook and task tracker for the **Salem & Richardson → Columbus (NADC Primary) & Ottawa (NADC DR)** datacenter migration.

**Target go-live: August 15**

---

## What this app does

- Tracks all pre-migration tasks and cutover steps across Phase 1 and Phase 2
- Ships with **56 pre-loaded Phase 1 tasks** across 7 categories (see [Initial Task Template](#initial-task-template))
- Supports three access roles: Admin, Privileged, and Viewer
- Table and card views with drag-to-reorder
- Export to Excel at any time
- Single JAR for production — serves the React frontend and REST API from one process

---

## Tech stack

| Layer | Technology |
|-------|-----------|
| Backend | Spring Boot 3.5, Spring Data JPA, Spring Security 6 (JWT) |
| Database (dev) | H2 in-memory — zero setup, auto-seeded on every start |
| Database (prod) | Oracle 12c+ |
| Migrations | Flyway (separate scripts for H2 and Oracle) |
| Frontend | React 18, Vite, Tailwind CSS |
| Auth | Stateless JWT (HS384, 8-hour expiry) |

---

## Local Development Setup

### Prerequisites

| Tool | Version | Required for |
|------|---------|-------------|
| Java | 17 | Backend |
| Maven | 3.9+ | Backend build |
| Node.js | 18+ | Frontend |

> **Mac tip:** `JAVA_HOME=$(/usr/libexec/java_home -v 17)` points to the right JDK.

### 1. Start the backend

```bash
cd backend
JAVA_HOME=$(/usr/libexec/java_home -v 17) mvn spring-boot:run
```

- Runs on `http://localhost:8080`
- Uses H2 in-memory database (dev profile, the default)
- **Flyway automatically creates the schema and seeds all 56 Phase 1 tasks** on every start
- H2 console: `http://localhost:8080/h2-console`
  - JDBC URL: `jdbc:h2:mem:tracker`
  - User: `sa` · Password: *(leave blank)*

### 2. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

- Runs on `http://localhost:5173`
- Proxies all `/api` requests to `localhost:8080`

### Default login

| Username | Password | Role |
|----------|----------|------|
| `admin` | `Admin@2026` | ADMIN |

Change the password after first login via the **Users** panel (top-right header).

---

## User Roles

| Role | Permissions |
|------|------------|
| **ADMIN** | Full access: create, edit, delete tasks; manage users; upload/reset templates; export |
| **PRIVILEGED** | Create and edit tasks; export — cannot delete or manage users |
| **VIEWER** | Read-only access to all tasks and phases |

Admins manage users from the **Users** button in the header. Users are created with a username, role, and initial password.

---

## Initial Task Template

Every fresh deployment (dev or prod) automatically loads **56 Phase 1 tasks** via a Flyway seed migration (`V4__seed_phase1.sql`). No manual import needed.

| # | Category | Tasks | Priority | Dependencies |
|---|----------|-------|----------|-------------|
| 1 | Infrastructure & Provisioning | 8 | CRITICAL | — |
| 2 | Configuration & Setup | 3 | CRITICAL | Infrastructure & Provisioning |
| 3 | Functional Accounts | 8 | HIGH | Infrastructure & Provisioning |
| 4 | GOS Database Migration | 6 | CRITICAL | Functional Accounts |
| 5 | Application Deployment | 11 | HIGH | GOS Database Migration, Configuration & Setup |
| 6 | Access Requests | 4 | HIGH | Infrastructure & Provisioning |
| 7 | ControlM Migration | 9 | HIGH | Infrastructure & Provisioning, Functional Accounts |

All tasks start with status **Not Started** and environment **PRODUCTION**.

If you ever need to reset back to the original template, use the **Admin → Reset & Reload** button in the UI (ADMIN role only).

The raw template JSON lives at [`seed/nadc-phase1-tasks.json`](seed/nadc-phase1-tasks.json) and can also be re-uploaded via **Admin → Upload Template**.

---

## Building for Production

Run this on a machine with Java 17, Maven 3.9+, and Node 18+:

```bash
cd backend
JAVA_HOME=$(/usr/libexec/java_home -v 17) mvn clean package -DskipTests
```

Maven automatically runs `npm install && npm run build` inside `frontend/`, bundles the React app into `backend/src/main/resources/static/`, and produces a single fat JAR:

```
backend/target/tracker-0.1.0.jar
```

---

## Production Deployment (Oracle)

See **[DEPLOY.md](DEPLOY.md)** for the full guide. Summary:

### 1. Oracle schema user

```sql
CREATE USER nadc_tracker IDENTIFIED BY <password>;
GRANT CONNECT, RESOURCE, UNLIMITED TABLESPACE TO nadc_tracker;
```

### 2. Environment variables on the VM

```bash
SPRING_PROFILES_ACTIVE=prod
ORACLE_DB_URL=jdbc:oracle:thin:@//your-oracle-host:1521/your-service-name
ORACLE_DB_USERNAME=nadc_tracker
ORACLE_DB_PASSWORD=<your-oracle-password>
NADC_JWT_SECRET=<base64-encoded HS384 key — see DEPLOY.md §2>
```

### 3. Run

```bash
export $(cat /etc/nadc-tracker/env | xargs)
java -jar tracker-0.1.0.jar
```

Flyway runs the Oracle DDL migrations (`V1–V3`) on first start and creates the schema. The admin account is seeded automatically.

> **Note:** The H2 seed migration (`V4__seed_phase1.sql`) does **not** run on Oracle. Upload the initial task template manually via **Admin → Upload Template** after first login, using the file at `seed/nadc-phase1-tasks.json`.

### 4. Systemd + Nginx

DEPLOY.md includes ready-to-paste configs for running the app as a systemd service behind Nginx.

---

## Project Structure

```
nadc-migration-tracker/
├── backend/                        # Spring Boot application
│   ├── src/main/java/com/nadc/tracker/
│   │   ├── controller/             # REST endpoints
│   │   ├── service/                # Business logic
│   │   ├── model/                  # JPA entities
│   │   ├── dto/                    # Request/response records
│   │   ├── security/               # JWT filter, provider
│   │   └── config/                 # CORS, SPA fallback, security
│   └── src/main/resources/
│       ├── db/migration/           # Flyway — H2 (dev)
│       └── db/oracle/              # Flyway — Oracle (prod)
├── frontend/                       # React + Vite
│   └── src/
│       ├── pages/                  # TrackerPage, LoginPage
│       ├── components/             # TaskTable, TaskCard, TaskModal, AdminPanel, UsersModal
│       ├── api/client.js           # All API calls (authApi, taskApi, adminApi, userApi)
│       └── lib/
│           ├── exportExcel.js      # Excel export (SheetJS)
│           └── taskConstants.js    # Priority / status metadata
└── seed/
    └── nadc-phase1-tasks.json      # Phase 1 task template (upload or reference)
```

---

## API Reference

```
POST   /api/auth/login
GET    /api/tasks?phase=X&environment=Y
GET    /api/tasks/{id}
GET    /api/tasks/phase1-status
POST   /api/tasks                        (ADMIN, PRIVILEGED)
PUT    /api/tasks/{id}                   (ADMIN, PRIVILEGED)
PATCH  /api/tasks/reorder                (ADMIN, PRIVILEGED)
DELETE /api/tasks/{id}                   (ADMIN)
POST   /api/admin/upload                 (ADMIN) — multipart JSON/YAML template
DELETE /api/admin/reset                  (ADMIN)
POST   /api/admin/reset-reload           (ADMIN)
GET    /api/admin/export                 (ADMIN)
GET    /api/admin/users                  (ADMIN)
POST   /api/admin/users                  (ADMIN)
PUT    /api/admin/users/{id}             (ADMIN)
```

---

## Key Features

- **Drag-and-drop reordering** — reorder tasks within the same level in table or card view; order is persisted to the database
- **Subtasks** — up to 3 levels deep (category → task → sub-task); add subtasks directly from a row's `+` button
- **Dependency tracking** — tasks with incomplete dependencies are flagged with a warning indicator
- **Phase gate** — a banner warns if Phase 1 has incomplete tasks before Phase 2 can be executed
- **Environment filter** — filter the board by QA / UAT / Production
- **Excel export** — downloads a formatted `.xlsx` with colour-coded priority and status columns
- **Template upload/reset** — ADMIN can upload a JSON or YAML task template to bulk-import or reset all tasks

---

## Local commands reference

```bash
# Backend
cd backend
mvn spring-boot:run                                         # dev (H2, auto-seed)
mvn spring-boot:run -Dspring-boot.run.profiles=prod        # prod (Oracle)
mvn test                                                    # run tests
mvn clean package -DskipTests                              # build fat JAR

# Frontend
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # bundle into backend/src/main/resources/static/
```
