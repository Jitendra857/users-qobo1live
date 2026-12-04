-- ============================================================================
-- Qobo1live BDM / Global Portal Default Configuration Seed (PostgreSQL)
-- Safe & Idempotent: Uses INSERT ... WHERE NOT EXISTS / ON CONFLICT DO NOTHING
-- ============================================================================

-- 1. System Settings for 3-Day Free Entry Frame & 2-Live Reward Rule
INSERT INTO "system_settings" ("id", "key", "value")
SELECT gen_random_uuid()::text, 'free_entry_frame_enabled', 'true'
WHERE NOT EXISTS (SELECT 1 FROM "system_settings" WHERE "key" = 'free_entry_frame_enabled');

INSERT INTO "system_settings" ("id", "key", "value")
SELECT gen_random_uuid()::text, 'free_entry_frame_days', '3'
WHERE NOT EXISTS (SELECT 1 FROM "system_settings" WHERE "key" = 'free_entry_frame_days');

INSERT INTO "system_settings" ("id", "key", "value")
SELECT gen_random_uuid()::text, 'two_live_claim_coins_amount', '500'
WHERE NOT EXISTS (SELECT 1 FROM "system_settings" WHERE "key" = 'two_live_claim_coins_amount');

INSERT INTO "system_settings" ("id", "key", "value")
SELECT gen_random_uuid()::text, 'two_live_claim_sessions_required', '2'
WHERE NOT EXISTS (SELECT 1 FROM "system_settings" WHERE "key" = 'two_live_claim_sessions_required');

-- 2. Default 3-Day Free Entry Frame in AvatarFrame catalog (if not already present)
INSERT INTO "avatar_frames" ("id", "name", "image", "price", "category", "status", "durationDays", "createdAt", "updatedAt")
SELECT
    gen_random_uuid()::text,
    '3-Day Welcome Free Entry Frame',
    '/uploads/frames/neon_cyber_frame.svg',
    0,
    'VIP',
    'active',
    3,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM "avatar_frames" WHERE "name" = '3-Day Welcome Free Entry Frame'
);

-- 3. Default "2 Live Complete Claim Coins" Dynamic Task (if not already present)
INSERT INTO "dynamic_tasks" (
    "id", "title", "description", "type", "targetCategory", "frequency",
    "roomType", "targetMetric", "targetValue", "reward", "autoReward",
    "status", "createdAt", "updatedAt"
)
SELECT
    gen_random_uuid()::text,
    '2 Live Complete Claim Coins',
    'Complete 2 live streaming / audio sessions to claim bonus coins',
    'DAILY',
    'HOST',
    'DAILY',
    'ANY',
    'SESSION_COUNT',
    2,
    500,
    false,
    'active',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM "dynamic_tasks" WHERE "title" = '2 Live Complete Claim Coins'
);
