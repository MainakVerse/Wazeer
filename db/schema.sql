CREATE TABLE IF NOT EXISTS users (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text        NOT NULL,
  email         text        NOT NULL UNIQUE,  -- stored lowercased
  password_hash text        NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Clients shown on the Client Research page.
CREATE TABLE IF NOT EXISTS clients (
  id             integer     PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name           text        NOT NULL UNIQUE,
  industry       text        NOT NULL,
  city           text        NOT NULL,
  contact_name   text        NOT NULL,
  contact_email  text        NOT NULL,
  status         text        NOT NULL CHECK (status IN ('Active', 'Prospect', 'On Hold')),
  annual_value   bigint      NOT NULL,  -- INR
  last_contacted date        NOT NULL
);

-- One logo per client, stored as SVG markup.
ALTER TABLE clients ADD COLUMN IF NOT EXISTS logo text;

-- Research behind each client's own page.
CREATE TABLE IF NOT EXISTS client_research (
  client_id integer PRIMARY KEY REFERENCES clients (id) ON DELETE CASCADE,
  data      jsonb   NOT NULL
);

-- Project requests shown on the Intake page.
CREATE TABLE IF NOT EXISTS intakes (
  id        integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  client_id integer NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  title     text    NOT NULL,
  service   text    NOT NULL,
  source    text    NOT NULL CHECK (source IN ('Referral', 'Website', 'Email', 'Event', 'Outreach')),
  owner     text    NOT NULL,
  priority  text    NOT NULL CHECK (priority IN ('High', 'Medium', 'Low')),
  status    text    NOT NULL CHECK (status IN ('New', 'In Review', 'Approved')),
  estimate  bigint  NOT NULL,  -- INR
  received  date    NOT NULL,
  UNIQUE (client_id, title)
);

-- Meetings and form drafts behind each intake's own page.
CREATE TABLE IF NOT EXISTS intake_details (
  intake_id integer PRIMARY KEY REFERENCES intakes (id) ON DELETE CASCADE,
  data      jsonb   NOT NULL
);

-- Delivery projects: each one is an approved intake of a researched client. Finance and Legal hang off these.
CREATE TABLE IF NOT EXISTS projects (
  id        integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  code      text    NOT NULL UNIQUE,
  name      text    NOT NULL,
  client_id integer NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  value     bigint  NOT NULL,  -- INR
  status    text    NOT NULL CHECK (status IN ('In Progress', 'At Risk', 'Completed'))
);

-- Invoices, expenses, contracts and the other tab rows; their fields are defined in src/lib/records.ts.
CREATE TABLE IF NOT EXISTS records (
  id         integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  kind       text    NOT NULL,
  project_id integer REFERENCES projects (id) ON DELETE CASCADE,
  data       jsonb   NOT NULL
);
CREATE INDEX IF NOT EXISTS records_kind ON records (kind);

-- One saved form per Settings tab.
CREATE TABLE IF NOT EXISTS settings (
  key  text  PRIMARY KEY,
  data jsonb NOT NULL
);

-- A client's research leads to one intake, never a second.
CREATE UNIQUE INDEX IF NOT EXISTS intakes_one_per_client ON intakes (client_id);

-- Documents attached on a client's own page.
CREATE TABLE IF NOT EXISTS client_files (
  id         integer     PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  client_id  integer     NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  name       text        NOT NULL,
  size       integer     NOT NULL,  -- bytes
  author     text        NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  content    bytea       NOT NULL
);
CREATE INDEX IF NOT EXISTS client_files_client ON client_files (client_id);

-- Meeting recordings and note files added on an intake.
CREATE TABLE IF NOT EXISTS intake_files (
  id         integer     PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  intake_id  integer     NOT NULL REFERENCES intakes (id) ON DELETE CASCADE,
  name       text        NOT NULL,
  mime       text        NOT NULL,
  size       integer     NOT NULL,  -- bytes
  author     text        NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  content    bytea       NOT NULL
);

-- AI work that carries on after the user leaves; a finished one is a notification.
CREATE TABLE IF NOT EXISTS jobs (
  id          integer     PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id     uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  intake_id   integer     NOT NULL REFERENCES intakes (id) ON DELETE CASCADE,
  type        text        NOT NULL CHECK (type IN ('analyse', 'transcribe', 'documents')),
  data        jsonb       NOT NULL,
  status      text        NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'done', 'failed')),
  summary     text        NOT NULL DEFAULT '',
  seen        boolean     NOT NULL DEFAULT false,
  attempts    integer     NOT NULL DEFAULT 0,
  claimed_at  timestamptz,  -- kept fresh by whoever is working on it
  created_at  timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);
CREATE INDEX IF NOT EXISTS jobs_user ON jobs (user_id, id DESC);

-- Generated documents of an intake.
CREATE TABLE IF NOT EXISTS intake_documents (
  id         integer     PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  job_id     integer     NOT NULL REFERENCES jobs (id) ON DELETE CASCADE,
  intake_id  integer     NOT NULL REFERENCES intakes (id) ON DELETE CASCADE,
  kind       text        NOT NULL,
  status     text        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready', 'failed')),
  content    bytea,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS intake_documents_intake ON intake_documents (intake_id);
-- What the file was rendered from: shown when the document is opened, and revised when it is regenerated.
ALTER TABLE intake_documents ADD COLUMN IF NOT EXISTS source jsonb;

-- The working state of an intake's discovery: its fields and the current text of its summary and SOW.
CREATE TABLE IF NOT EXISTS discoveries (
  intake_id   integer PRIMARY KEY REFERENCES intakes (id) ON DELETE CASCADE,
  data        jsonb   NOT NULL,
  portal_hash text    UNIQUE  -- SHA-256 of the client portal link's token
);

-- A copy of every approved version. Its text is never changed; sharing and the client's approval are added to it.
CREATE TABLE IF NOT EXISTS discovery_versions (
  intake_id       integer     NOT NULL REFERENCES discoveries (intake_id) ON DELETE CASCADE,
  kind            text        NOT NULL CHECK (kind IN ('summary', 'sow')),
  version         integer     NOT NULL,
  content         text        NOT NULL,
  approved_by     text        NOT NULL,
  approved_at     timestamptz NOT NULL DEFAULT now(),
  shared_at       timestamptz,
  client_approver text,
  client_date     date,
  client_method   text,
  PRIMARY KEY (intake_id, kind, version)
);
