-- V4 inserted tasks with explicit IDs 1-61.
-- H2's identity sequence does not advance when IDs are supplied explicitly,
-- so the next auto-generated insert would collide with an existing ID.
-- V8 (Phase 2 seed) will insert IDs 62-86 and reset to 87.
-- This sets the intermediate value to 62.
ALTER TABLE tasks ALTER COLUMN id RESTART WITH 62;
