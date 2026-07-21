-- Phase 2 seed data — 5 parent tasks, 21 subtasks = 26 total Phase 2 tasks
-- Plus 4 Phase 2 external prerequisites
-- Last updated from: nadc-migration-tasks-2026-07-21.xlsx

-- ── Phase 2 External Prerequisites ────────────────────────────────────────────

INSERT INTO phase_external_deps (phase, name, status) VALUES
  (2, 'Transaction History (TH) is up and available in NADC', 'PENDING'),
  (2, 'DTAS is running and available in NADC', 'PENDING'),
  (2, 'Data has been loaded from Salem to GOS DB in NADC', 'PENDING'),
  (2, 'Bidirectional replication between Salem and NADC is turned OFF (MANDATORY)', 'PENDING');

-- ── Parent tasks (phase=2, IDs 62-65, 92) ─────────────────────────────────────

INSERT INTO tasks (id, title, description, phase, status, priority, environments, sort_order, created_at, last_updated)
VALUES
  (62, 'Core Functionality',
       'End-to-end dry run of file processing through the NADC stack. Dry Run Window: 4 hours.',
       2, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (63, 'PDE UI Screens Test',
       'Validate user access and BAU operations via the PDE terminal UI on the NADC host',
       2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (64, 'PDE Web UI Test',
       'Validate that the PDE web application is accessible and functional from NADC',
       2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (65, 'SFTP Tests',
       'Test SFTP connectivity to Stratus via nightly electronic reporting ControlM jobs. Coordinate with Stratus to ensure test files are discarded; order date can be adjusted.',
       2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (92, 'MyAccess API Connectivity Test',
       'Provisioning to PDE is controlled via a MyTech-hub request, with the request being provisioned via MyAccess. ' || chr(10) || chr(10) ||
       'MyAccess reaches PDE APIs via a Load Balancer. We need to switch the Load Balancer configuration to point to NADC. GLB : pde.db.jpmchase.net' || chr(10) || chr(10) ||
       'MyAccess team should be able to do a /ping test and get a successful 200-OK response. ',
       2, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

UPDATE tasks SET notes = 'Needs a switch in Load Balancer configuration.' || chr(10) || 'FQDN : pde.db.jpmchase.net'
WHERE id = 92;

-- ── Subtasks: Core Functionality (parent=62, IDs 66-79) ──────────────────────

INSERT INTO tasks (id, title, description, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (66, 'Step 1: Identify a clearing file for Visa and Mastercard loaded in the past month',
       NULL, 2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 62, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (67, 'Step 2: Prepare DELETE (DML) script to erase all data related to the above files',
       'Erase all data across the following tables: DUPE_CHK, BATCH, PDE, PDE_ACTION, PDE_CB_ADD, PDE_IPA_ADD, PDE_FIN, LD_TMP_PDE',
       2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 62, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (68, 'Step 3: Bring down all PDE & CBIS jobs in Salem',
       NULL, 2, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 62, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (69, 'Step 4: Bring up all PDE jobs in NADC by enabling the STAT conditions',
       'The jobs that we should be targeting ' || chr(10) ||
       '-PdeD_FwaForceLoadMatchCyclic' || chr(10) ||
       '-PdeD_FwaPdeProcQueueCyclic',
       2, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 62, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (71, 'Step 6: Copy the files to /prod/confirm directory using WGET',
       NULL, 2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 62, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (72, 'Step 7: DTAS moves the files to /eprod/dtaas_incoming/confirm',
       NULL, 2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 62, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (73, 'Step 8: Filewatcher job moves the file to /eprod/confirm',
       NULL, 2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 62, 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (74, 'Step 9: Filewatcher job in /eprod/confirm triggers the Load Match jobs',
       NULL, 2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 62, 8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (75, 'Step 10: Validate data loaded in PDE (GOS DB); validate Match runs and chargebacks are matched to deposits in TH',
       NULL, 2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 62, 9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (76, 'Step 11: Repeat Steps 6–10 for Visa, Mastercard, and ECP files',
       NULL, 2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 62, 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (77, 'Step 12: Run Refund Research job; validate REFUND_YN field is updated correctly',
       NULL, 2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 62, 11, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (78, 'Step 13: Run PDE-Case Staging job; validate all PDE data moves to staging table for CBIS creation',
       NULL, 2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 62, 12, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (79, 'Step 14: Run LD_TMP_PDE; validate record and match actions move to LD_TMP_PDE for all three files',
       NULL, 2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 62, 13, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Step 5 inserted separately because it has both description and notes

INSERT INTO tasks (id, title, description, notes, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (70, 'Step 5: Run the delete script via the DATAFIX ControlM job',
       'Use the controlM job : PMMS1_30166Pde0_Execute_Datafix_Sql to run the delete script prepared in Step 2.',
       'PMMS1_30166Pde0_Execute_Datafix_Sql',
       2, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 62, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: PDE UI Screens Test (parent=63, IDs 80-83) ─────────────────────

INSERT INTO tasks (id, title, description, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (80, 'Step 1: Users log in to the prod host via Sofia with SELF_ACCESSOR role on the NADC host',
       NULL, 2, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 63, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (81, 'Step 2: Run preliminary commands to verify correct access (.profile, which pdejr, klist)',
       'Verify: .profile check, which pdejr, klist — confirms keytab access for database connectivity',
       2, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 63, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (82, 'Step 3: Users create a manual chargeback and match it to a deposit transaction',
       NULL, 2, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 63, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (83, 'Step 4: Users run other BAU operations (e.g. PDE unmatch report)',
       NULL, 2, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 63, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: PDE Web UI Test (parent=64, IDs 84-85) ─────────────────────────

INSERT INTO tasks (id, title, description, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (84, 'Step 1: Provide users the PDE web UI URL and ask them to access it',
       NULL, 2, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 64, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (85, 'Step 2: Users access the PDE web UI and perform BAU tasks',
       NULL, 2, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 64, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtask: SFTP Tests (parent=65, ID 86) ────────────────────────────────────

INSERT INTO tasks (id, title, description, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (86, 'Test SFTP connectivity to Stratus via nightly electronic reporting ControlM jobs',
       'Run the following ControlM jobs and verify SFTP connectivity to Stratus. Coordinate with Stratus to ensure test files are discarded. Order date can be adjusted.' || chr(10) || chr(10) ||
       '1. PMMS1_30166PdeF_LegacyReports' || chr(10) ||
       '2. PdeD_Fwa_Chargebacks_SFTP_to_Stratus' || chr(10) ||
       '3. PdeD_Fwa_Verizon_Chargebacks_SFTP_to_Stratus' || chr(10) ||
       '4. PdeD_Fwa_NOC_Returns_SFTP_to_Stratus' || chr(10) ||
       '5. PdeD_Fwa_EDI_Chargebacks_SFTP_to_Stratus' || chr(10) ||
       '6. PdeD_Fwa_Citibank_Rejects_SFTP_to_Stratus',
       2, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 65, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Phase 2 parent-level task dependencies ────────────────────────────────────

INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (63, 62); -- PDE UI after Core Functionality
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (64, 62); -- PDE Web UI after Core Functionality
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (65, 62); -- SFTP Tests after Core Functionality

-- ── Reset sequence past all explicitly seeded IDs ─────────────────────────────

ALTER TABLE tasks ALTER COLUMN id RESTART WITH 93;
