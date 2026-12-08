-- Synthetic PostgreSQL contract. NOT a Supabase migration or a production RPC.
BEGIN;
CREATE ROLE bq_fixture_owner NOLOGIN;
CREATE ROLE bq_fixture_member NOLOGIN;
CREATE ROLE bq_fixture_a NOLOGIN IN ROLE bq_fixture_member;
CREATE ROLE bq_fixture_b NOLOGIN IN ROLE bq_fixture_member;
CREATE ROLE bq_fixture_reviewer NOLOGIN IN ROLE bq_fixture_member;
CREATE ROLE bq_fixture_anon NOLOGIN;

CREATE SCHEMA bq_fixture AUTHORIZATION bq_fixture_owner;
SET ROLE bq_fixture_owner;
REVOKE ALL ON SCHEMA bq_fixture FROM PUBLIC;
ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
GRANT USAGE ON SCHEMA bq_fixture TO bq_fixture_member;

CREATE TABLE bq_fixture.assignments (
  id integer PRIMARY KEY,
  athlete name NOT NULL,
  quest_day date NOT NULL,
  quest_zone text NOT NULL CHECK (quest_zone IN ('Europe/Berlin','UTC','America/Los_Angeles')),
  state text NOT NULL CHECK (state IN ('eligible','already_accepted','closed')),
  UNIQUE (id, athlete, quest_day, quest_zone)
);

-- A test stand-in for a validated private upload receipt, not a bucket/object path.
CREATE TABLE bq_fixture.receipts (
  id integer PRIMARY KEY,
  assignment_id integer NOT NULL REFERENCES bq_fixture.assignments(id),
  owner_role name NOT NULL,
  validated boolean NOT NULL
);
CREATE TABLE bq_fixture.review_scope (
  reviewer name NOT NULL,
  assignment_id integer NOT NULL REFERENCES bq_fixture.assignments(id),
  PRIMARY KEY (reviewer, assignment_id)
);
CREATE TABLE bq_fixture.submissions (
  assignment_id integer PRIMARY KEY,
  athlete name NOT NULL,
  quest_day date NOT NULL,
  quest_zone text NOT NULL,
  receipt_id integer NOT NULL UNIQUE REFERENCES bq_fixture.receipts(id),
  submitted_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','accepted','rejected')),
  decided_at timestamptz,
  decided_by name,
  reason text CHECK (reason IN ('day_not_verifiable','completion_not_verifiable')),
  FOREIGN KEY (assignment_id, athlete, quest_day, quest_zone)
    REFERENCES bq_fixture.assignments(id, athlete, quest_day, quest_zone),
  CHECK (decided_at IS NULL OR decided_at >= submitted_at),
  CHECK (decided_by IS NULL OR decided_by <> athlete),
  CHECK (
    (state = 'pending' AND decided_at IS NULL AND decided_by IS NULL AND reason IS NULL) OR
    (state = 'accepted' AND decided_at IS NOT NULL AND decided_by IS NOT NULL AND reason IS NULL) OR
    (state = 'rejected' AND decided_at IS NOT NULL AND decided_by IS NOT NULL AND reason IS NOT NULL)
  )
);

-- Underlying trusted identity is a PostgreSQL test role. Never substitute a
-- request-provided role or a client-set GUC for Supabase auth.uid() outside this fixture.
CREATE FUNCTION bq_fixture.actor() RETURNS name
LANGUAGE sql STABLE SET search_path = pg_catalog, pg_temp
AS $$ SELECT NULLIF(current_setting('role', true), 'none')::name $$;

CREATE FUNCTION bq_fixture.can_review(p_assignment integer) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp
AS $$
 SELECT EXISTS (
   SELECT 1 FROM bq_fixture.review_scope r
   JOIN bq_fixture.assignments a ON a.id = r.assignment_id
   WHERE r.reviewer = bq_fixture.actor() AND r.assignment_id = p_assignment AND a.athlete <> r.reviewer
 )
$$;
ALTER TABLE bq_fixture.submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY scoped_read ON bq_fixture.submissions FOR SELECT TO bq_fixture_member
  USING (athlete = bq_fixture.actor() OR bq_fixture.can_review(assignment_id));

-- No direct SELECT of athlete role, reviewer role, or upload receipt, and no direct writes.
GRANT SELECT (assignment_id, quest_day, quest_zone, submitted_at, state, decided_at, reason)
  ON bq_fixture.submissions TO bq_fixture_member;
GRANT EXECUTE ON FUNCTION bq_fixture.actor(), bq_fixture.can_review(integer)
  TO bq_fixture_member;

CREATE FUNCTION bq_fixture.is_past(p_day date, p_zone text, p_server_now timestamptz)
RETURNS boolean LANGUAGE sql STABLE SET search_path = pg_catalog, pg_temp
AS $$ SELECT p_day < (p_server_now AT TIME ZONE p_zone)::date $$;

CREATE FUNCTION bq_fixture.submit(p_assignment integer, p_shown_day date, p_receipt integer)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
DECLARE
  v_actor name := bq_fixture.actor();
  v_assignment bq_fixture.assignments%ROWTYPE;
BEGIN
  SELECT * INTO v_assignment FROM bq_fixture.assignments a
  WHERE a.id = p_assignment AND a.athlete = v_actor AND a.state = 'eligible'
    AND a.quest_day = p_shown_day
    AND bq_fixture.is_past(a.quest_day, a.quest_zone, statement_timestamp());
  IF NOT FOUND THEN RETURN false; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM bq_fixture.receipts r
    WHERE r.id = p_receipt AND r.assignment_id = v_assignment.id AND r.owner_role = v_actor AND r.validated
  ) THEN RETURN false; END IF;
  INSERT INTO bq_fixture.submissions (assignment_id, athlete, quest_day, quest_zone, receipt_id)
  VALUES (v_assignment.id, v_actor, v_assignment.quest_day, v_assignment.quest_zone, p_receipt)
  ON CONFLICT DO NOTHING;
  RETURN FOUND;
END
$$;

CREATE FUNCTION bq_fixture.decide(p_assignment integer, p_state text, p_reason text DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $$
BEGIN
  IF NOT bq_fixture.can_review(p_assignment) THEN RETURN false; END IF;
  IF p_state IS NULL OR p_state NOT IN ('accepted','rejected')
    OR (p_state = 'accepted' AND p_reason IS NOT NULL)
    OR (p_state = 'rejected' AND (p_reason IS NULL OR p_reason NOT IN ('day_not_verifiable','completion_not_verifiable')))
  THEN RETURN false; END IF;
  UPDATE bq_fixture.submissions AS s
  SET state = p_state, reason = p_reason, decided_at = statement_timestamp(), decided_by = bq_fixture.actor()
  WHERE s.assignment_id = p_assignment AND s.state = 'pending'
    AND (
      p_state = 'rejected' OR EXISTS (
        SELECT 1 FROM bq_fixture.assignments a
        JOIN bq_fixture.receipts r ON r.assignment_id = a.id
        WHERE a.id = s.assignment_id AND a.athlete = s.athlete AND a.state = 'eligible'
          AND r.id = s.receipt_id AND r.owner_role = s.athlete AND r.validated IS TRUE
      )
    );
  RETURN FOUND;
END
$$;
GRANT EXECUTE ON FUNCTION bq_fixture.submit(integer,date,integer) TO bq_fixture_member;
-- Limit review action to the fixture reviewer and then require per-assignment review scope.
GRANT EXECUTE ON FUNCTION bq_fixture.decide(integer,text,text) TO bq_fixture_reviewer;
RESET ROLE;
COMMIT;
