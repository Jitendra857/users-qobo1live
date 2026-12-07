-- ============================================================================
-- Seed Default Portal Manager Account for Mobile Number: 9587736762
-- Safe & Idempotent: Inserts or updates only in bdm_portal_members
-- ============================================================================

INSERT INTO "bdm_portal_members" (
    "id", "username", "passwordHash", "role", "fullName", "country", "phone", "email", "status"
) VALUES (
    md5(random()::text || clock_timestamp()::text || '9587736762'),
    'jitendra_bdm',
    '$2b$10$JTtJ.ufkIJpxG6SmfMDRx.psxwjDVZwinYSFgX2PLlXnqq/y4dXiW',
    'super_admin',
    'Jitendra BDM',
    'India',
    '9587736762',
    'jitendra@qobo1live.in',
    'active'
)
ON CONFLICT ("username") DO UPDATE SET
    "phone" = EXCLUDED."phone",
    "status" = 'active',
    "updatedAt" = CURRENT_TIMESTAMP;
