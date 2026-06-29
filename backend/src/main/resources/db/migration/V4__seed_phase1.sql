-- Phase 1 seed data — 7 parent tasks, 49 subtasks
-- IDs 1-7: parent (root) tasks, sort_order matches position
-- IDs 8-56: subtasks grouped under their parent

-- ── Parent tasks ─────────────────────────────────────────────────────────────

INSERT INTO tasks (id, title, description, phase, status, priority, environments, sort_order, created_at, last_updated)
VALUES
  (1, 'Infrastructure & Provisioning',
      'Provision all compute, networking, and storage resources in NADC Primary and DR',
      1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (2, 'Configuration & Setup',
      'Run configuration blueprints and directory scripts on all provisioned NADC hosts',
      1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (3, 'Functional Accounts',
      'Create and onboard all functional accounts required for NADC Primary and DR',
      1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (4, 'GOS Database Migration',
      'Provision and migrate the GOS Oracle database to NADC, including GoldenGate replication setup',
      1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (5, 'Application Deployment',
      'Configure and deploy all applications to NADC Primary and DR hosts',
      1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (6, 'Access Requests',
      'Set up all inbound and outbound connectivity and file transfer access for NADC',
      1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (7, 'ControlM Migration',
      'Migrate all ControlM job definitions from Salem to new NADC hosts',
      1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: Infrastructure & Provisioning (parent=1) ───────────────────────

INSERT INTO tasks (id, title, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (8,  'Request GTI to provision 6 RHEL 9+ VMs in NADC (2 PDE, 2 CBIS, 2 DaaS)',
       1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 1, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (9,  'Request GTI to provision 4 landing pad servers in NADC',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (10, 'Request GTI to provision load balancer in NADC',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (11, 'Provision 7 NAS mounts in NADC, guarded by Vormetric',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (12, 'Request GTI to provision 6 RHEL 9+ VMs in NADC DR (2 PDE, 2 CBIS, 2 DaaS)',
       1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 1, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (13, 'Request GTI to provision 4 landing pad servers in NADC DR',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (14, 'Request GTI to provision load balancer in NADC DR',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (15, 'Provision 7 NAS mounts in NADC DR, guarded by Vormetric',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: Configuration & Setup (parent=2) ───────────────────────────────

INSERT INTO tasks (id, title, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (16, 'Run configuration blueprint on NADC hosts (libraries, tools, memory, directory permissions)',
       1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 2, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (17, 'Run configuration blueprint on NADC DR hosts',
       1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 2, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (18, 'Run directory creation scripts for the NFS mounts on both Primary and DR',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 2, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: Functional Accounts (parent=3) ─────────────────────────────────

INSERT INTO tasks (id, title, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (19, 'Create DSPT_APPS functional account in NADC',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (20, 'Onboard DSPT_APPS to Sofia',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (21, 'Create DSPT_APPS functional account in NADC DR',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (22, 'Onboard DSPT_APPS to Sofia (for NADC DR)',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (23, 'Create DSPD_APPS_30166 (GOS functional account) in NADC',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (24, 'Onboard DSPD_APPS_30166 to Sofia',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (25, 'Create DSPD_APPS_30166 (GOS functional account) in NADC DR',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (26, 'Onboard DSPD_APPS_30166 to Sofia (for NADC DR)',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: GOS Database Migration (parent=4) ──────────────────────────────

INSERT INTO tasks (id, title, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (27, 'Provision the GOS production database',
       1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 4, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (28, 'Set up functional accounts and keytabs for Kerberos authentication to GOS NADC',
       1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 4, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (29, 'DBAs take an export of the current Salem database and import into GOS NADC',
       1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 4, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (30, 'DBAs verify permissions, roles, and grants on all database objects in GOS',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 4, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (31, 'Set up DB links between PDE and transaction history databases in GOS',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 4, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (32, 'Set up bidirectional GoldenGate replication between Salem and NADC GOS databases',
       1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 4, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: Application Deployment (parent=5) ──────────────────────────────

INSERT INTO tasks (id, title, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (33, 'Create and update the tnsnames.ora and sqlnet.ora files',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (34, 'Create the jaas.conf file, ensuring it points to the correct Kerberos CC file',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (35, 'Set up .bashrc on all Primary and DR hosts to point to bashrc_custom under shared NFS mount',
       1, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 5, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (36, 'Make sure pde.properties is updated',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (37, 'Make sure bulkprint.properties is updated',
       1, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 5, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (38, 'Update boxes.sh in all Spring Boot applications to add newly provisioned Primary and DR hosts',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (39, 'Configure Jenkins pipeline to deploy to NADC primary hosts',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (40, 'Configure Jenkins pipeline to deploy to NADC DR hosts',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (41, 'Create configuration scripts to update application properties to point to GOS NADC database',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (42, 'Set up SSL certificates for all applications running in NADC',
       1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 5, 9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (43, 'Share host details and SSL certificates with dependent applications for API calls',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: Access Requests (parent=6) ─────────────────────────────────────

INSERT INTO tasks (id, title, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (44, 'Access requests for MFTS (Managed File Transfer System), inbound and outbound',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 6, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (45, 'Set up inbound connectivity to Stratus engine',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 6, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (46, 'Set up outbound connectivity to Stratus engine',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 6, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (47, 'Set up inbound and outbound connectivity for DTAS for moving files between hosts and directories',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 6, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: ControlM Migration (parent=7) ──────────────────────────────────

INSERT INTO tasks (id, title, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (48, 'Submit ACM (access control request) for ControlM agent/host communication',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (49, 'Onboard new NADC hosts to ControlM',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (50, 'Set up new configuration hosts in ControlM',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (51, 'Set up STAT matrix in ControlM',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (52, 'Export all ControlM jobs from Salem host',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (53, 'Update exported jobs to run as DSPD_APPS functional account (currently run as admin)',
       1, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 7, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (54, 'Update jobs to use new NADC hostnames and STAT conditions',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (55, 'Update the .ini files used in ControlM XML to point to the correct tnsnames',
       1, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 7, 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (56, 'Import updated XML file into ControlM',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Dependencies ─────────────────────────────────────────────────────────────
-- Configuration & Setup depends on Infrastructure & Provisioning
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (2, 1);
-- Functional Accounts depends on Infrastructure & Provisioning
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (3, 1);
-- GOS Database Migration depends on Functional Accounts
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (4, 3);
-- Application Deployment depends on GOS Database Migration and Configuration & Setup
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (5, 4);
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (5, 2);
-- Access Requests depends on Infrastructure & Provisioning
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (6, 1);
-- ControlM Migration depends on Infrastructure & Provisioning and Functional Accounts
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (7, 1);
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (7, 3);
