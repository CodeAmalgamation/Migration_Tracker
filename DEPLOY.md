# Deployment Guide — NADC Migration Tracker

Target: single-JAR deployment on a Linux VM with Oracle DB access.

---

## Prerequisites

| Requirement | Version |
|-------------|---------|
| Java        | 17 (OpenJDK or Oracle JDK) |
| Maven       | 3.9+ (build machine only) |
| Node.js     | 18+ (build machine only) |
| Oracle DB   | 12c or later |

---

## 1. Create the Oracle schema user

Run as DBA (e.g. `SYSTEM`):

```sql
CREATE USER nadc_tracker IDENTIFIED BY <your-password>;
GRANT CONNECT, RESOURCE TO nadc_tracker;
GRANT CREATE SESSION TO nadc_tracker;
GRANT UNLIMITED TABLESPACE TO nadc_tracker;
```

Flyway will create all tables automatically on first startup. You do **not** need to run the SQL files manually.

---

## 2. Generate a JWT secret

The secret must be a base64-encoded key of at least 48 bytes (for HS384).

```bash
# Generate on any Linux/Mac machine
openssl rand -base64 64
```

Copy the output — you'll set it as `NADC_JWT_SECRET` below.

---

## 3. Build the fat JAR

On a machine with Java 17, Maven 3.9+, and Node 18+:

```bash
cd backend
JAVA_HOME=$(java -XshowSettings:all -version 2>&1 | grep java.home | awk '{print $3}') \
  mvn clean package -DskipTests
```

This runs `npm install && npm run build` in the `frontend/` directory automatically, bundles the React app into `backend/src/main/resources/static/`, then packages everything into:

```
backend/target/tracker-0.1.0.jar
```

Copy the JAR to the VM.

---

## 4. Set environment variables on the VM

Create `/etc/nadc-tracker/env` (or export in your start script):

```bash
SPRING_PROFILES_ACTIVE=prod

# Oracle connection
ORACLE_DB_URL=jdbc:oracle:thin:@//your-oracle-host:1521/your-service-name
ORACLE_DB_USERNAME=nadc_tracker
ORACLE_DB_PASSWORD=<your-oracle-password>

# JWT secret (generated in step 2)
NADC_JWT_SECRET=<your-base64-secret>
```

**Never commit these values to git.**

---

## 5. Run the application

```bash
export $(cat /etc/nadc-tracker/env | xargs)
java -jar /opt/nadc-tracker/tracker-0.1.0.jar
```

The app starts on port **8080** and serves both the API (`/api/**`) and the React frontend (`/`).

On first start, Flyway runs the three Oracle migrations (`V1–V3`) and creates the schema. A default admin account is seeded:
- **Username:** `admin`
- **Password:** `Admin@2026`

**Change the admin password immediately after first login** via the Users panel.

### Load the initial task template

The H2 dev seed (`V4__seed_phase1.sql`) does not run against Oracle. After first login, load the Phase 1 tasks manually:

1. In the app header, click **Admin** → **Upload Template**
2. Upload the file: `seed/nadc-phase1-tasks.json` (included in the repository)
3. The 56 Phase 1 tasks will be created immediately

Alternatively, use the API directly:
```bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@2026"}' | jq -r .token)

curl -X POST http://localhost:8080/api/admin/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@seed/nadc-phase1-tasks.json"
```

---

## 6. Systemd service (optional)

Create `/etc/systemd/system/nadc-tracker.service`:

```ini
[Unit]
Description=NADC Migration Tracker
After=network.target

[Service]
Type=simple
User=nadc
WorkingDirectory=/opt/nadc-tracker
EnvironmentFile=/etc/nadc-tracker/env
ExecStart=/usr/bin/java -jar /opt/nadc-tracker/tracker-0.1.0.jar
Restart=on-failure
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable nadc-tracker
sudo systemctl start nadc-tracker
sudo journalctl -u nadc-tracker -f   # tail logs
```

---

## 7. Nginx reverse proxy (optional, for port 80/443)

```nginx
server {
    listen 80;
    server_name your-vm-hostname;

    location / {
        proxy_pass         http://127.0.0.1:8080;
        proxy_set_header   Host $host;
        proxy_set_header   X-Real-IP $remote_addr;
        proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_read_timeout 300s;
    }
}
```

---

## Redeployment

```bash
# Build new JAR (on build machine)
cd backend && mvn clean package -DskipTests

# Copy to VM
scp backend/target/tracker-0.1.0.jar user@vm:/opt/nadc-tracker/

# Restart service on VM
sudo systemctl restart nadc-tracker
```

Flyway will detect that migrations V1–V3 are already applied and skip them. New migrations (V4+) run automatically on restart.

---

## Rollback

Flyway does not support automatic rollback. To roll back:
1. Stop the service.
2. Deploy the previous JAR.
3. If schema changes were made (new migration), restore a DB backup or write a compensating migration.

---

## Environment variable reference

| Variable | Required | Description |
|----------|----------|-------------|
| `SPRING_PROFILES_ACTIVE` | Yes (prod) | Set to `prod` |
| `ORACLE_DB_URL` | Yes | `jdbc:oracle:thin:@//host:port/service` |
| `ORACLE_DB_USERNAME` | Yes | Oracle schema user |
| `ORACLE_DB_PASSWORD` | Yes | Oracle schema password |
| `NADC_JWT_SECRET` | Yes | Base64-encoded HS384 key (48+ bytes raw) |
| `SERVER_PORT` | No | Override default port 8080 |
