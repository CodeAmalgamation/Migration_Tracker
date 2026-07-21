-- Phase 1 seed data — 7 parent tasks, 55 subtasks = 62 total Phase 1 tasks
-- Last updated from: nadc-migration-tasks-2026-07-21.xlsx

-- ── Parent tasks ─────────────────────────────────────────────────────────────
-- sort_order: Infra(0), Functional(1), Config(2), AppDeploy(3), GOS DB(4), Access(5), ControlM(6)

INSERT INTO tasks (id, title, description, phase, status, priority, environments, sort_order, created_at, last_updated)
VALUES
  (1, 'Infrastructure & Provisioning',
      'Provision all compute, networking, and storage resources in NADC Primary and DR',
      1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (3, 'Functional Accounts',
      'Create and onboard all functional accounts required for NADC Primary and DR',
      1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (2, 'Configuration & Setup',
      'Run configuration blueprints and directory scripts on all provisioned NADC hosts',
      1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (5, 'Application Deployment',
      'Configure and deploy all applications to NADC Primary and DR hosts',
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

INSERT INTO tasks (id, title, description, notes, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (8, 'Request GTI to provision 6 RHEL 9+ VMs in NADC (2 PDE, 2 CBIS, 2 DaaS)',
      NULL, NULL,
      1, 'IN_PROGRESS', 'CRITICAL', 'PRODUCTION', 1, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (9, 'Request GTI to provision 2 landing pad servers in NADC',
      'Raise a provisioning request with GTI to provision 2 landing pad servers in NADC Primary RHEL 9+.' || chr(10) || chr(10) ||
      'The traffic routing architecture is as follows: DTAAS connects to a Global Load Balancer (GLB), which sits in front of 2 Local Load Balancers (LLBs). One LLB routes traffic to the 2 Primary landing pad servers in NADC, and the other LLB routes traffic to the 2 DR landing pad servers. The GLB traffic switch determines whether DTAAS file transfers are directed to the Primary or DR environment at any given time.' || chr(10) || chr(10) ||
      'Landing pad servers act as a secure intermediary between DTAS and our application hosts, handling file movement between directories on the shared NAS mounts (e.g. /prod/confirm, /eprod/dtaas_incoming/confirm) without exposing the core application hosts to direct external connectivity. These servers must have access to the same shared NAS mounts as the application hosts.',
      NULL,
      1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (10, 'Request GTI to provision Local load balancer in NADC',
       'Raise a request with GTI to provision the following local load balancers:' || chr(10) || chr(10) ||
       'pde-nadc-aurora.paymentech.com — routes traffic to the 2 Primary landing pad servers in NADC' || chr(10) ||
       'pde-nadc-broomfield.paymentech.com — routes traffic to the 2 DR landing pad servers in NADC DR',
       'Register both LLBs with the GLB so that DTAS connecting to pde-sftp-nadc.paymentech.com is correctly routed to either Primary or DR based on the GLB traffic switch' || chr(10) ||
       'Validate end-to-end routing from GLB → LLB → Landing Pad Servers before sign-off',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (11, 'Provision 12 NAS mounts in NADC, guarded by Vormetric',
       'We need the following NAS Mounts in NADC + 2 Landing Pad Servers' || chr(10) || chr(10) ||
       'Mounts :' || chr(10) || chr(10) ||
       '/eprod' || chr(10) || '/prod' || chr(10) || '/namer' || chr(10) || '/enamer' || chr(10) ||
       '/logger' || chr(10) || '/shared' || chr(10) || '/eadj1' || chr(10) || '/eadj2' || chr(10) ||
       '/ecbi1' || chr(10) || '/ecbi2' || chr(10) || '/ecbi3' || chr(10) || '/ecbi4',
       NULL,
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (12, 'Request GTI to provision 6 RHEL 9+ VMs in NADC DR (2 PDE, 2 CBIS, 2 DaaS)',
       NULL, NULL,
       1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 1, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (13, 'Request GTI to provision 2 landing pad servers in NADC DR',
       'Raise a provisioning request with GTI to provision 2 landing pad servers in NADC DR' || chr(10) || chr(10) ||
       'The traffic routing architecture is as follows: DTAS connects to a Global Load Balancer (GLB), which sits in front of 2 Local Load Balancers (LLBs). One LLB routes traffic to the 2 Primary landing pad servers in NADC, and the other LLB routes traffic to the 2 DR landing pad servers. The GLB traffic switch determines whether DTAS file transfers are directed to the Primary or DR environment at any given time.' || chr(10) || chr(10) ||
       'Landing pad servers act as a secure intermediary between DTAS and our application hosts, handling file movement between directories on the shared NAS mounts (e.g. /prod/confirm, /eprod/dtaas_incoming/confirm) without exposing the core application hosts to direct external connectivity. These servers must have access to the same shared NAS mounts as the application hosts.',
       NULL,
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (14, 'Request GTI to provision Global load balancer in NADC',
       'Raise a request with GTI to provision the following Global load balancer:' || chr(10) || chr(10) ||
       'Hostname: pde-sftp-nadc.paymentech.com' || chr(10) ||
       'Mirrors the existing pde-sftp-paymentech.com setup' || chr(10) || chr(10) ||
       'Configure the GLB to route traffic to the two LLBs below based on the traffic switch setting' || chr(10) || chr(10) ||
       'pde-nadc-aurora.paymentech.com' || chr(10) ||
       'pde-nadc-broomfield.paymentech.com',
       NULL,
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (15, 'Provision 12 NAS mounts in NADC DR, guarded by Vormetric',
       'We need the following NAS Mounts in NADC DR + 2 Landing Pad Servers' || chr(10) || chr(10) ||
       'Mounts :' || chr(10) || chr(10) ||
       '/eprod' || chr(10) || '/prod' || chr(10) || '/namer' || chr(10) || '/enamer' || chr(10) ||
       '/logger' || chr(10) || '/shared' || chr(10) || '/eadj1' || chr(10) || '/eadj2' || chr(10) ||
       '/ecbi1' || chr(10) || '/ecbi2' || chr(10) || '/ecbi3' || chr(10) || '/ecbi4',
       NULL,
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 1, 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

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
  (24, 'Onboard DSPT_APPS_30166 to Sofia',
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

-- ── Subtasks: Configuration & Setup (parent=2, IDs 16-18, 87-90) ─────────────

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

INSERT INTO tasks (id, title, description, notes, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (87, 'Setup replication between NAS mounts',
       'We need to setup replication between NAS Mounts on Aurora and BroomField datacenters' || chr(10) ||
       'This replication is essential to ensure we can flip to DR in NADC at any given point',
       'Mounts :' || chr(10) || chr(10) ||
       '/eprod' || chr(10) || '/prod' || chr(10) || '/namer' || chr(10) || '/enamer' || chr(10) ||
       '/logger' || chr(10) || '/shared' || chr(10) || '/edaj1' || chr(10) || '/edaj2' || chr(10) ||
       '/ecbi1' || chr(10) || '/ecbi2' || chr(10) || '/ecbi3' || chr(10) || '/ecbi4',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 2, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (88, 'Create and update the tnsnames.ora and sqlnet.ora files',
       'Ensure the sqlnet.ora file is updated to reflect the correct authentication method (Kerberos) and encryption settings required for GOS connectivity. Both files should be placed in the correct Oracle home directory and validated by attempting a successful database connection from each host using the DSPD_APPS_30166 functional account.',
       'NAMES.DIRECTORY_PATH = (TNSNAMES, HOSTNAME, EZCONNECT)' || chr(10) ||
       'SQLNET.INBOUND_CONNECT_TIMEOUT = 180' || chr(10) ||
       'SQLNET.AUTHENTICATION_SERVICES = (KERBEROS5)' || chr(10) ||
       'SQLNET.AUTHENTICATION_KERBEROS5_SERVICE = oracle' || chr(10) ||
       'SQLNET.FALLBACK_AUTHENTICATION = TRUE' || chr(10) ||
       'SQLNET.KERBEROS5_CONF = /etc/krb5.conf' || chr(10) ||
       'SQLNET_KERBEROS5_CONF_MIT = TRUE' || chr(10) ||
       'SQLNET.KERBEROS5_CC_NAME = /var/sophiakrb/dspt_apps/cc/krb5cc_dspt_apps_kd' || chr(10) || chr(10) || chr(10) ||
       'Tnsnames.ora should have these entries ' || chr(10) ||
       'PDE_PROD' || chr(10) ||
       'TH_PROD',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 2, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (89, 'Set up shared NFS mount and configure bashrc_custom with NADC environment variables',
       'Create the /shared NFS mount on all NADC Primary and DR hosts.  Create the file /shared/config/.bashrc_custom and populate it with the following NADC-specific environment variables:' || chr(10) || chr(10) ||
       'umask 0002' || chr(10) ||
       'ulimit -u 7000' || chr(10) ||
       'ulimit -n 7000' || chr(10) ||
       'export KRB5_CONFIG=/etc/krb5.conf' || chr(10) ||
       'export KRB5CCNAME=/var/sophiakrb/dspt_apps/cc/krb5cc_dspt_apps_kp' || chr(10) ||
       'export ORACLE_HOME=/apps/oracle' || chr(10) ||
       'export LD_LIBRARY_PATH=$${ORACLE_HOME}/lib' || chr(10) ||
       'export DATADIR=/prod' || chr(10) ||
       'export EDATADIR=/eprod' || chr(10) ||
       'export LD_LIBRARY_PATH=/opt/ctmag/ctm/exe:$LD_LIBRARY_PATH' || chr(10) ||
       'export CONTROLM=/opt/ctmag/ctm' || chr(10) ||
       'export PATH=$PATH:/opt/ctmag/ctm/exe' || chr(10) ||
       'export LD_LIBRARY_PATH=$LD_LIBRARY_PATH:/home/dspt_apps/sw/apps/bin' || chr(10) ||
       'export TNS_ADMIN=/shared/config/oracle' || chr(10) ||
       'export CPAN_BRIDGE_SCRIPT="/home/dspt_apps/sw/apps/scripts/python_helpers/cpan_bridge.py"' || chr(10) ||
       'export KRB5_TRACE=/tmp/krb5_trace.log' || chr(10) ||
       'export ORA_KERB_CONF=/etc/krb5.conf' || chr(10) ||
       'export ORA_KERB_CC=/var/sophiakrb/liq_dbdeploy_dev/cc/krb5cc_autodeploy_30166_prod' || chr(10) ||
       'export JAVA_HOME=/home/dspt_apps/sw/jdk/java' || chr(10) ||
       'export PERL5LIB=$PERL5LIB:/home/dspt_apps/sw/apps/scripts/perl',
       'Update the .bash_profile on each of the 6 NADC Primary and DR hosts to internally call /shared/config/.bashrc_custom so that all environment variables are consistently applied across all hosts from a single source. Validate by logging into each host as DSPT_APPS and confirming all variables are set correctly.',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 2, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),

  (90, 'Configure DTAAS for PDE on NADC',
       'Complete the onboarding request spreadsheet from DTAAS for dtaas_30166_prod account.' || chr(10) ||
       'Run  AAAS : 10982 to create ssh Key file under directory /etc/ssh/auth_keys/' || chr(10) ||
       'Login as root or a dtaas_30166_prod account and update the dtaas_30166_prod file with the SSH Keys shared by the DTAAS team. ' || chr(10) ||
       'This will allow them to connect to our Landing Pad Servers as dtaas_30166_prod user.',
       'DTAAS will have to ensure they are pointing to the new GLB from PDE' || chr(10) ||
       'Verify connectivity post this change. ' || chr(10) || chr(10) ||
       'DTAS will connect to the GLB (pde-sftp-nadc.paymentech.com), and based on the traffic switch configured on the GLB, requests will be routed to either the Primary or DR environment via the respective LLB.',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 2, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Subtasks: Application Deployment (parent=5, IDs 35-44) ───────────────────
-- Note: tnsnames.ora task moved to Configuration & Setup (ID 88)

INSERT INTO tasks (id, title, description, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (35, 'Create the jaas.conf file, ensuring it points to the correct Kerberos CC file',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (36, 'Set up .bashrc on all Primary and DR hosts to point to bashrc_custom under shared NFS mount',
       NULL, 1, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 5, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (37, 'Make sure pde.properties is updated',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (38, 'Make sure bulkprint.properties is updated',
       NULL, 1, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 5, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (39, 'Update boxes.sh in all Spring Boot applications to add newly provisioned Primary and DR hosts',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (40, 'Configure Jenkins pipeline to deploy to NADC primary hosts',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (41, 'Configure Jenkins pipeline to deploy to NADC DR hosts',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (42, 'Create configuration scripts to update application properties to point to GOS NADC database',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (43, 'Set up SSL certificates for all applications running in NADC',
       NULL, 1, 'NOT_STARTED', 'CRITICAL', 'PRODUCTION', 5, 8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (44, 'Share host details and SSL certificates with dependent applications for API calls',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 5, 9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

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

-- ── Subtasks: ControlM Migration (parent=7, IDs 49, 51-58, 91) ───────────────
-- Note: "Update exported jobs to run as DSPT_APPS" removed; replaced by migration script task (ID 91)

INSERT INTO tasks (id, title, description, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (49, 'Submit ACM (access control request) for ControlM agent/host communication',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (52, 'Onboard new NADC hosts to ControlM',
       'Make a request to controlM SME team to onboard the newly provisioned (Primary + DR) hosts on the controlM Server (P074)',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (51, 'Remove Unused Jobs from Control-M for PDE',
       'There are quite a few controlM jobs which are no longer in use. Use NADC as an opportunity to clean those up.',
       1, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 7, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (53, 'Set up new configuration hosts in ControlM',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (54, 'Set up STAT matrix in ControlM',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (55, 'Export all ControlM jobs from Salem host',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (56, 'Update jobs to use new NADC hostnames and STAT conditions',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (57, 'Update the .ini files used in ControlM XML to point to the correct tnsnames',
       NULL, 1, 'NOT_STARTED', 'MEDIUM', 'PRODUCTION', 7, 8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  (58, 'Import updated XML file into ControlM',
       NULL, 1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO tasks (id, title, description, phase, status, priority, environments, parent_id, sort_order, created_at, last_updated)
VALUES
  (91, 'Run ControlM Migration Script on Salem XML Export',
       'Export the ControlM job definitions from Salem as an XML file and run the ControlM migration script against it. The script will apply the following updates to all PDE job definitions:' || chr(10) || chr(10) ||
       'Functional Account Update' || chr(10) || chr(10) ||
       'All jobs currently running as admin will be updated to run as dspt_apps' || chr(10) || chr(10) ||
       'Start/Stop Job Updates' || chr(10) || chr(10) ||
       'Start and stop jobs for all Spring Boot applications will be updated to reflect the new NADC configuration' || chr(10) || chr(10) ||
       'Directory Path Updates' || chr(10) || chr(10) ||
       'All job definitions referencing /sw/apps will be updated to /home/dspt_apps/sw/apps to reflect the new directory structure on NADC hosts' || chr(10) || chr(10) ||
       'Script Path Updates' || chr(10) || chr(10) ||
       'Jobs that explicitly reference scripts using absolute paths (e.g. /home/admin/bin/dothis.ksh) will be updated to invoke the script name directly (e.g. dothis.ksh), relying on the PATH environment variable set in bashrc_custom to resolve the correct location' || chr(10) || chr(10) ||
       'Once the migration script has been applied, review the updated XML for accuracy before importing it into ControlM.',
       1, 'NOT_STARTED', 'HIGH', 'PRODUCTION', 7, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ── Dependencies ─────────────────────────────────────────────────────────────

INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (2, 1); -- Config depends on Infra
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (3, 1); -- Functional Accounts depends on Infra
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (4, 3); -- GOS DB depends on Functional Accounts
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (5, 4); -- App Deployment depends on GOS DB
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (5, 2); -- App Deployment depends on Config
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (6, 1); -- Access Requests depends on Infra
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (7, 1); -- ControlM depends on Infra
INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (7, 3); -- ControlM depends on Functional Accounts
