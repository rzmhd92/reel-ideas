-- Reel Ideas — v1 schema (SPEC.md section 4). Safe to run more than once.

CREATE TABLE IF NOT EXISTS boards (
  id          text PRIMARY KEY,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ideas (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id           text NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
  reel_url           text NOT NULL,
  caught_eye         text[] NOT NULL DEFAULT '{}',
  twist              text CHECK (char_length(twist) <= 280),
  make_by            date NOT NULL,
  make_by_preset     text NOT NULL CHECK (make_by_preset IN ('this_week', 'next_week', 'picked')),
  post_on            date,
  made_at            timestamptz,
  calendar_added_at  timestamptz,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ideas_board_id_make_by_idx ON ideas (board_id, make_by);

CREATE TABLE IF NOT EXISTS events (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  board_id    text NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
  type        text NOT NULL CHECK (type IN ('add_opened')),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS events_board_id_type_idx ON events (board_id, type);
