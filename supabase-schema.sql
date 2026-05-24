-- ============================================================
-- Tagalong — Supabase Schema
-- Run this in the Supabase SQL editor after creating your project
-- ============================================================

-- TRIPS
CREATE TABLE trips (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title        TEXT NOT NULL,
  sub          TEXT,
  cover        TEXT DEFAULT '🎉',
  color        TEXT DEFAULT '#FF6B5B',
  host         TEXT NOT NULL,
  start_date   DATE NOT NULL,
  end_date     DATE NOT NULL,
  invitees     TEXT[] DEFAULT '{}',
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- EVENTS
CREATE TABLE events (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id          UUID REFERENCES trips(id) ON DELETE CASCADE,
  day_index        INTEGER NOT NULL,
  title            TEXT NOT NULL,
  time             TEXT,
  end_time         TEXT,
  location         TEXT,
  description      TEXT,
  host             TEXT NOT NULL,
  color            TEXT DEFAULT '#FF6B5B',
  cover            TEXT DEFAULT '🎉',
  rotation         NUMERIC DEFAULT 0,
  external_url     TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- RSVPS (upserted on change; toggled off on re-tap)
CREATE TABLE rsvps (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id     UUID REFERENCES events(id) ON DELETE CASCADE,
  user_name    TEXT NOT NULL,
  status       TEXT CHECK (status IN ('going', 'maybe', 'no')),
  updated_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, user_name)
);

-- REACTIONS (toggled per user per emoji per event)
CREATE TABLE reactions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id     UUID REFERENCES events(id) ON DELETE CASCADE,
  emoji        TEXT NOT NULL,
  user_name    TEXT NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, emoji, user_name)
);

-- COMMENTS
CREATE TABLE comments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id     UUID REFERENCES events(id) ON DELETE CASCADE,
  user_name    TEXT NOT NULL,
  text         TEXT NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Row Level Security — public read + write (link-sharing model)
-- ============================================================

ALTER TABLE trips     ENABLE ROW LEVEL SECURITY;
ALTER TABLE events    ENABLE ROW LEVEL SECURITY;
ALTER TABLE rsvps     ENABLE ROW LEVEL SECURITY;
ALTER TABLE reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments  ENABLE ROW LEVEL SECURITY;

-- Allow all operations for anon role (SSR reads, public trip access)
CREATE POLICY "public_all" ON trips     FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON events    FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON rsvps     FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON reactions FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON comments  FOR ALL TO anon USING (true) WITH CHECK (true);

-- Allow all operations for authenticated role (logged-in users via magic link)
CREATE POLICY "auth_all" ON trips     FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON events    FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON rsvps     FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON reactions FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON comments  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- Realtime — enable for live updates
-- Run in Supabase Dashboard > Database > Replication,
-- or via SQL:
-- ============================================================

-- Enable realtime for these tables
ALTER PUBLICATION supabase_realtime ADD TABLE events;
ALTER PUBLICATION supabase_realtime ADD TABLE rsvps;
ALTER PUBLICATION supabase_realtime ADD TABLE reactions;
ALTER PUBLICATION supabase_realtime ADD TABLE comments;
ALTER PUBLICATION supabase_realtime ADD TABLE trips;
