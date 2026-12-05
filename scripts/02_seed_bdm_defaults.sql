-- ============================================================================
-- Qobo1live BDM / Global Portal Default Configuration Seed (PostgreSQL)
-- 100% Safe for Live Play Store Production DB:
--   - Only inserts isolated portal keys into "system_settings"
--   - Does NOT touch "avatar_frames", "dynamic_tasks", "users", or any app table
--   - Works on all PostgreSQL versions (no extension required)
-- ============================================================================

INSERT INTO "system_settings" ("id", "key", "value")
SELECT md5(random()::text || clock_timestamp()::text || 'free_entry_frame_enabled'), 'free_entry_frame_enabled', 'true'
WHERE NOT EXISTS (SELECT 1 FROM "system_settings" WHERE "key" = 'free_entry_frame_enabled');

INSERT INTO "system_settings" ("id", "key", "value")
SELECT md5(random()::text || clock_timestamp()::text || 'free_entry_frame_days'), 'free_entry_frame_days', '3'
WHERE NOT EXISTS (SELECT 1 FROM "system_settings" WHERE "key" = 'free_entry_frame_days');

INSERT INTO "system_settings" ("id", "key", "value")
SELECT md5(random()::text || clock_timestamp()::text || 'two_live_claim_coins_amount'), 'two_live_claim_coins_amount', '500'
WHERE NOT EXISTS (SELECT 1 FROM "system_settings" WHERE "key" = 'two_live_claim_coins_amount');

INSERT INTO "system_settings" ("id", "key", "value")
SELECT md5(random()::text || clock_timestamp()::text || 'two_live_claim_sessions_required'), 'two_live_claim_sessions_required', '2'
WHERE NOT EXISTS (SELECT 1 FROM "system_settings" WHERE "key" = 'two_live_claim_sessions_required');
