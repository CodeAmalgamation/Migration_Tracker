-- Phase 1 seed data — 7 parent tasks, 54 subtasks = 61 total
-- Last updated from: nadc-migration-tasks-2026-07-17.xlsx

-- ── Parent tasks ─────────────────────────────────────────────────────────────
-- sort_order matches xlsx section order: Infra, Config, AppDeploy, Functional, GOS DB, Access, ControlM

INSERT INTO tasks (id, title, description, phase, status, priority, environments, sort_order, created_at, last_updated)
VALUES
  (1, 'Infrastructure & Provisioning',
      'Provision all compute, networking, and storage resources in NADC Primary and DR',
      1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (2, 'Configuration & Setup',
      'Run configuration blueprints and directory scripts on all provisioned NADC hosts',
      1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (5, 'Application Deployment',
      'Configure and deploy all applications to NADC Primary and DR hosts',
      1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (3, 'Functional Accounts',
      'Create and onboard all functional accounts required for NADC Primary and DR',
      1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (4, 'GOS Database Migration',
      'Provision and migrate the GOS Oracle database to NADC, including GoldenGate replication setup',
      1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (6, 'Access Requests',
      'Set up all inbound and outbound connectivity and file transfer access for NADC',
      1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (7, 'ControlM Migration',
      'Migrate all ControlM job definitions from Salem to new NADC hosts',
      1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: Infrastructure & Provisioning (parent=1, IDs 8-15) ─────────────

INSERT INTO tasks (id, title, description, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (8,  'Request GTI to provision 6 RHEL 9+ VMs in NADC (2 PDE, 2 CBIS, 2 DaaS)',
       NULL,
       1, 'IN_PROGRESS', 'CRITICAL', 'PRODUCTION', 1, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (9,  'Request GTI to provision 4 landing pad servers in NADC',
       NULL,
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (10, 'Request GTI to provision load balancer in NADC',
       NULL,
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (11, 'Provision 12 NAS mounts in NADC, guarded by Vormetric',
       'We need the following NAS Mounts in NADC' || chr(10) || chr(10) ||
       'Mounts :' || chr(10) || chr(10) ||
       '/eprod' || chr(10) || '/prod' || chr(10) || '/namer' || chr(10) || '/enamer' || chr(10) ||
       '/logger' || chr(10) || '/shared' || chr(10) || '/eadj1' || chr(10) || '/eadj2' || chr(10) ||
       '/ecbi1' || chr(10) || '/ecbi2' || chr(10) || '/ecbi3' || chr(10) || '/ecbi4',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (12, 'Request GTI to provision 6 RHEL 9+ VMs in NADC DR (2 PDE, 2 CBIS, 2 DaaS)',
       NULL,
       1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 1, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (13, 'Request GTI to provision 4 landing pad servers in NADC DR',
       NULL,
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (14, 'Request GTI to provision load balancer in NADC DR',
       NULL,
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (15, 'Provision 12 NAS mounts in NADC DR, guarded by Vormetric',
       'We need the following NAS Mounts in NADC DR' || chr(10) || chr(10) ||
       'Mounts :' || chr(10) || chr(10) ||
       '/eprod' || chr(10) || '/prod' || chr(10) || '/namer' || chr(10) || '/enamer' || chr(10) ||
       '/logger' || chr(10) || '/shared' || chr(10) || '/eadj1' || chr(10) || '/eadj2' || chr(10) ||
       '/ecbi1' || chr(10) || '/ecbi2' || chr(10) || '/ecbi3' || chr(10) || '/ecbi4',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: Configuration & Setup (parent=2, IDs 16-18) ────────────────────

INSERT INTO tasks (id, title, description, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (16, 'Run configuration blueprint on NADC hosts (libraries, tools, memory, directory permissions)',
       'The configuration Blueprint installs all tools required by our Application.' || chr(10) || chr(10) ||
       'Python' || chr(10) || 'Perl' || chr(10) || 'Lib-tiff' || chr(10) || 'Vormetric Agent' || chr(10) ||
       'ControlM Agent' || chr(10) || 'Oracle Thick Client' || chr(10) || 'EPV' || chr(10) ||
       'ReflectionX Libraries' || chr(10) || 'Dynatrace' || chr(10) ||
       'Resizes home directory to allocate 64GB',
       1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 2, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (17, 'Run directory creation scripts for the NFS mounts on both Primary and DR',
       'Today we have multiple NAS Mounts , once we have onboarded the NAS mounts to our hosts. We need to ensure that we have similar directory setup as SALEM created on both NADC Primary and DR.' || chr(10) || chr(10) ||
       'Mounts :' || chr(10) || chr(10) ||
       '/eprod' || chr(10) || '/prod' || chr(10) || '/namer' || chr(10) || '/enamer' || chr(10) ||
       '/logger' || chr(10) || '/shared' || chr(10) || '/edaj1' || chr(10) || '/edaj2' || chr(10) ||
       '/ecbi1' || chr(10) || '/ecbi2' || chr(10) || '/ecbi3' || chr(10) || '/ecbi4',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 2, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (18, 'Run configuration blueprint on NADC DR hosts',
       'The configuration Blueprint installs all tools required by our Application.' || chr(10) || chr(10) ||
       'Python' || chr(10) || 'Perl' || chr(10) || 'Lib-tiff' || chr(10) || 'Vormetric Agent' || chr(10) ||
       'ControlM Agent' || chr(10) || 'Oracle Thick Client' || chr(10) || 'EPV' || chr(10) ||
       'ReflectionX Libraries' || chr(10) || 'Dynatrace' || chr(10) ||
       'Resizes home directory to allocate 64GB',
       1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 2, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: Application Deployment (parent=5, IDs 34-44) ───────────────────

INSERT INTO tasks (id, title, description, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (34, 'Create and update the tnsnames.ora and sqlnet.ora files',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (35, 'Create the jaas.conf file, ensuring it points to the correct Kerberos CC file',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (36, 'Set up .bashrc on all Primary and DR hosts to point to bashrc_custom under shared NFS mount',
       NULL, 1, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 5, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (37, 'Make sure pde.properties is updated',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (38, 'Make sure bulkprint.properties is updated',
       NULL, 1, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 5, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (39, 'Update boxes.sh in all Spring Boot applications to add newly provisioned Primary and DR hosts',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (40, 'Configure Jenkins pipeline to deploy to NADC primary hosts',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (41, 'Configure Jenkins pipeline to deploy to NADC DR hosts',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (42, 'Create configuration scripts to update application properties to point to GOS NADC database',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (43, 'Set up SSL certificates for all applications running in NADC',
       NULL, 1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 5, 9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (44, 'Share host details and SSL certificates with dependent applications for API calls',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: Functional Accounts (parent=3, IDs 19-27, 59-61) ───────────────

INSERT INTO tasks (id, title, description, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (19, 'Create DSPT_APPS functional account in NADC',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (20, 'Onboard DSPT_APPS to Sofia',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (21, 'Create DSPT_APPS functional account in NADC DR',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (22, 'Onboard DSPT_APPS to Sofia (for NADC DR)',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (23, 'Create DSPT_APPS_30166 (GOS functional account) in NADC',
       'This is the App2App functional account that will be used for connecting to the database by all applications',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (24, 'Onboard DSPD_APPS_30166 to Sofia',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (25, 'Create DSPT_APPS_30166 (GOS functional account) in NADC DR',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (26, 'Onboard DSPT_APPS_30166 to Sofia (for NADC DR)',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (27, 'Functional Account for APP_30165_CRM_TOOLS PeopleSoft',
       'Create a functional account equivalent of APP_30165_CRM_TOOLS for Peoplesoft Database in NADC',
       1, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 3, 8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (59, 'Functional Account DTAAS_30166_PROD For DTAAS',
       'Functional Account equivalent of DTAAS_30165_PROD in SALEM',
       1, 'NOT_STARTED', 'MEDIUM', '', 3, 9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (60, 'Functional Account DTAAS_30166_PROD_DR For DTAAS',
       'Functional Account Equivalent of DTAAS_30165_PROD_DR on Salem For DTAAS.',
       1, 'NOT_STARTED', 'MEDIUM', '', 3, 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (61, 'Onboard DTAAS Accounts (DTAAS_30166_PROD & DTAAS_30166_PROD_DR) to Sophia',
       'This functional account needs to be onboarded to Sophia under PDE (30166) Prod (Env)',
       1, 'NOT_STARTED', 'MEDIUM', '', 3, 11, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: GOS Database Migration (parent=4, IDs 28-33) ───────────────────

INSERT INTO tasks (id, title, description, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (28, 'Provision the GOS production database',
       NULL, 1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 4, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (29, 'Set up functional accounts and keytabs for Kerberos authentication to GOS NADC',
       NULL, 1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 4, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (30, 'DBAs take an export of the current Salem database and import into GOS NADC',
       NULL, 1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 4, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (31, 'DBAs verify permissions, roles, and grants on all database objects in GOS',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 4, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (32, 'Set up DB links between PDE and transaction history databases in GOS',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 4, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (33, 'Set up bidirectional GoldenGate replication between Salem and NADC GOS databases',
       NULL, 1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 4, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: Access Requests (parent=6, IDs 45-48) ──────────────────────────

INSERT INTO tasks (id, title, description, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (45, 'Access requests for MFTS (Managed File Transfer System), inbound and outbound',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 6, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (46, 'Set up Inbound connectivity to Stratus engine',
       'To receive clearing files from Stratus we need connectivity to Stratus Host and mount.' ||
       chr(10) || 'Stratus will have to whitelist PDE ips and share SSH Keys.',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 6, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (47, 'Set up inbound and outbound connectivity for DTAAS for moving files between hosts and directories',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 6, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (48, 'Set up outbound connectivity to Stratus engine',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 6, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: ControlM Migration (parent=7, IDs 49-58) ───────────────────────

INSERT INTO tasks (id, title, description, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (49, 'Submit ACM (access control request) for ControlM agent/host communication',
       NULL, 1, 'NOT_STARTED', 'HIGH',   'PRODUCTION', 7, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (50, 'Update exported jobs to run as DSPT_APPS functional account (currently run as admin)',
       NULL, 1, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 7, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (51, 'Remove Unused Jobs from Control-M for PDE',
       'There are quite a few controlM jobs which are no longer in use. Use NADC as an opportunity to clean those up.',
       1, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 7, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (52, 'Onboard new NADC hosts to ControlM',
       NULL, 1, 'NOT_STARTED', 'HIGH',   'PRODUCTION', 7, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (53, 'Set up new configuration hosts in ControlM',
       NULL, 1, 'NOT_STARTED', 'HIGH',   'PRODUCTION', 7, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (54, 'Set up STAT matrix in ControlM',
       NULL, 1, 'NOT_STARTED', 'HIGH',   'PRODUCTION', 7, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (55, 'Export all ControlM jobs from Salem host',
       NULL, 1, 'NOT_STARTED', 'HIGH',   'PRODUCTION', 7, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (56, 'Update jobs to use new NADC hostnames and STAT conditions',
       NULL, 1, 'NOT_STARTED', 'HIGH',   'PRODUCTION', 7, 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (57, 'Update the .ini files used in ControlM XML to point to the correct tnsnames',
       NULL, 1, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 7, 8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (58, 'Import updated XML file into ControlM',
       NULL, 1, 'NOT_STARTED', 'HIGH',   'PRODUCTION', 7, 9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Dependencies ─────────────────────────────────────────────────────────────

INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (2, 1); -- Config depends on Infra
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (3, 1); -- Functional Accounts depends on Infra
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (4, 3); -- GOS DB depends on Functional Accounts
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (5, 4); -- App Deployment depends on GOS DB
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (5, 2); -- App Deployment depends on Config
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (6, 1); -- Access Requests depends on Infra
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (7, 1); -- ControlM depends on Infra
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (7, 3); -- ControlM depends on Functional Accounts
