-- Fix: Hibernate expects Long (bigint), but existing columns may be integer/serial.
-- Only alter if table exists (safe for fresh DB where Hibernate creates tables).
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = current_schema() AND table_name = 'chat_threads') THEN
    ALTER TABLE chat_threads ALTER COLUMN id TYPE bigint USING id::bigint;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = current_schema() AND table_name = 'chat_messages') THEN
    ALTER TABLE chat_messages ALTER COLUMN id TYPE bigint USING id::bigint;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = current_schema() AND table_name = 'chat_read_status') THEN
    ALTER TABLE chat_read_status ALTER COLUMN id TYPE bigint USING id::bigint;
  END IF;
END $$;
