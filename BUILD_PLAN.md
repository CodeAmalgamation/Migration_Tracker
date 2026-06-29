# NADC Migration Tracker — Build Plan

## Project Vision

A web-based internal migration tracker for moving infrastructure from Salem and Richardson datacenters to NADC (Columbus and Ottawa). Serves two purposes: a **pre-flight checklist** (Phase 1) and an **executable runbook** (Phase 2). Used by ~20 internal users, with a defined lifespan ending shortly after the Aug 15 go-live.

---

## Technical Stack

| Decision | Choice |
|---|---|
| Backend | Spring Boot (Java 17) |
| Frontend | React + Vite + Tailwind CSS + shadcn/ui |
| ORM & Migrations | Spring Data JPA + Flyway |
| Auth | Spring Security + JWT |
| Template Format | JSON + YAML (status always defaults to NOT_STARTED on upload) |
| Deployment | Single JAR (React bundled inside Spring Boot), Oracle in prod, H2 in dev |

---

## Data Model Summary

### Users
- Fields: id, username, password (bcrypt hashed), role (ADMIN / PRIVILEGED / VIEWER)
- Default admin account seeded via Flyway

### Phase 1 Tasks — Pre-Go-Live Checks
- Fields: title, description, startDate, lastUpdated, status, assignedTo (free text), priority, environment, notes, parentTask (subtask ref), sortOrder, dependencies (linked tasks)

### Phase 2 Tasks — Runbook (Traffic Switch)
- Fields: title, description, assignedTo (free text), command (optional), expectedOutput, rollbackAction, status, notes

### Shared Rules
- **Statuses**: NOT_STARTED, IN_PROGRESS, BLOCKED, COMPLETED, SKIPPED
- **Priority**: CRITICAL, HIGH, MEDIUM, LOW — tasks ordered by priority
- **Environments**: QA, UAT, PRODUCTION — tasks tagged to one or more; filterable
- **Blocked rule**: notes field cannot be empty when status = BLOCKED
- **Dependencies**: linked to other tasks by reference; UI warns if dependency is not COMPLETED
- **Subtasks**: up to 3 levels deep; parent shows progress indicator (e.g. 3/5 done); parent status remains manual
- **Status on upload**: always defaults to NOT_STARTED regardless of file content

---

## Template Format (JSON)

```json
{
  "phase": 1,
  "tasks": [
    {
      "title": "Validate GoldenGate sync",
      "description": "Confirm replication lag is under 5 seconds",
      "priority": "CRITICAL",
      "assignedTo": "DB Team",
      "environment": ["Production"],
      "dependencies": ["Complete network cutover"],
      "notes": "",
      "subtasks": [
        {
          "title": "Check replication lag",
          "priority": "HIGH",
          "assignedTo": "Eric",
          "notes": "",
          "subtasks": [
            {
              "title": "Run lag check script",
              "priority": "HIGH",
              "assignedTo": "Eric",
              "notes": "",
              "subtasks": []
            }
          ]
        }
      ]
    }
  ]
}
```

Phase 2 tasks additionally include: `command`, `expectedOutput`, `rollbackAction`.

---

## UI / Visual Design

- **Dual view**: Toggle between Table view (dense, sortable) and Card view (rich, execution-friendly)
- **Status color coding**: Not Started = grey, In Progress = blue, Blocked = red, Completed = green, Skipped = muted/strikethrough
- **Priority left border**: Critical = red, High = orange, Medium = yellow, Low = grey
- **Subtask progress**: Badge on parent card/row (e.g. "3/5")
- **Phase divider**: Bold visual separator between Phase 1 and Phase 2 sections
- **Phase 1 gate**: Soft warning banner if any Phase 1 tasks are not COMPLETED or SKIPPED
- **No notifications** — dashboard-only tool

---

## Build Stages

### Stage 1 — Project Skeleton & Auth
- [ ] Fresh Spring Boot project with Spring Security, JWT, Flyway, H2 (dev) and Oracle (prod) profiles
- [ ] User entity: id, username, password (hashed), role (ADMIN / PRIVILEGED / VIEWER)
- [ ] Flyway migration: `V1__create_users.sql`
- [ ] Endpoints: `POST /api/auth/login` → returns JWT
- [ ] Seed script: default `admin` user
- [ ] Fresh React + Vite + Tailwind + shadcn/ui project
- [ ] Login page (username + password form)
- [ ] JWT stored in localStorage, attached to all API requests
- [ ] Protected routes based on role
- **Deliverable**: You can log in as admin, get a token, hit a protected endpoint

---

### Stage 2 — Data Model & Flyway Migrations
- [ ] Task entity (Phase 1): title, description, startDate, lastUpdated, status, assignedTo, priority, environment, notes, phase, parentTask, sortOrder
- [ ] Task entity (Phase 2): same base + command, expectedOutput, rollbackAction
- [ ] Flyway scripts: `V2__create_tasks.sql`, `V3__create_dependencies.sql`
- [ ] Self-referencing subtask relationship (max 3 levels enforced in backend)
- [ ] Task dependency join table
- **Deliverable**: Full schema in place, verified in H2 and Oracle DDL scripts ready

---

### Stage 3 — Core Task API
- [ ] CRUD endpoints for Phase 1 and Phase 2 tasks
- [ ] Role-based access: VIEWER = GET only, PRIVILEGED/ADMIN = full CRUD
- [ ] Validation: required fields, BLOCKED status requires non-empty notes, subtask depth max 3
- [ ] Dependency linking: warn if dependent task not complete
- [ ] Subtask progress calculation (x/y complete)
- [ ] Environment filtering (`?environment=Production`)
- **Deliverable**: Full API testable via Postman/curl

---

### Stage 4 — Task UI (Phase 1 & Phase 2)
- [ ] Main tracker page with Phase 1 / Phase 2 sections and visual divider
- [ ] Table view + Card view toggle
- [ ] Status color coding, priority left border
- [ ] Subtask progress badge on parent tasks
- [ ] Phase 1 soft warning banner (incomplete tasks blocking go-live)
- [ ] Dependency warning on task detail
- [ ] BLOCKED → notes required validation in UI
- [ ] Environment filter dropdown
- **Deliverable**: Full read + edit UI working end to end

---

### Stage 5 — Bulk Upload & Reset
- [ ] File upload UI (JSON or YAML)
- [ ] Template parser + validator (missing required fields flagged clearly)
- [ ] Overwrite-on-duplicate logic (matched by title)
- [ ] Admin "Reset & Reload" function (wipes all tasks, reloads from last template)
- [ ] Download current tasks as JSON (backup before reset)
- **Deliverable**: Admin can load, reset, and reload tasks from a file

---

### Stage 6 — User Management
- [ ] Admin UI: list users, create user, assign role, reset password, deactivate user
- [ ] Endpoints: `GET /api/admin/users`, `POST /api/admin/users`, `PUT /api/admin/users/{id}`
- **Deliverable**: Admin can manage all users without touching the database

---

### Stage 7 — Polish & Production Readiness
- [ ] Bundle React into Spring Boot JAR (single deployable)
- [ ] Flyway Oracle-compatible migration scripts finalized
- [ ] Environment variable config for Oracle credentials
- [ ] Flyway setup instructions
- [ ] VM deployment instructions
- [ ] Basic input sanitization pass
- **Deliverable**: Single JAR deployable to the internal VM against Oracle

---

## What's Not In Scope
- Email/Slack notifications
- Audit trail beyond Last Updated timestamp
- SSO or Active Directory integration
- Mobile optimization
- Post-migration analytics
