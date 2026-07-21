-- V4 inserted Phase 1 tasks with explicit IDs 1-61 and 87-91.
-- H2's identity sequence does not advance when IDs are supplied explicitly,
-- so the next auto-generated insert would collide with an existing ID.
-- V8 (Phase 2 seed) will insert IDs 62-86 and 92, then reset to 93.
-- This sets the intermediate value to 92 (safe for any auto-inserts between migrations).
ALTER TABLE tasks ALTER COLUMN id RESTART WITH 92;
