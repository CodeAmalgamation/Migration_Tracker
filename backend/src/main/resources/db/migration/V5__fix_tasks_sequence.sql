-- V4 inserted tasks with explicit IDs 1-56.
-- H2's identity sequence does not advance when IDs are supplied explicitly,
-- so the next auto-generated insert would collide with ID 1.
-- This resets the sequence to start from 57.
ALTER TABLE tasks ALTER COLUMN id RESTART WITH 57;
