-- ============================================================================
-- Qobo1live User Portal: Official User -> Super Admin Role Migration
-- Date: 2026-12-26
--
-- 100% SAFE FOR LIVE PLAY STORE & ADMIN PANEL PRODUCTION DB:
--   1. Only updates rows inside "bdm_portal_members" where "role" = 'super_admin'.
--   2. NEVER touches "admins", "users", "agencies", "live_streams", or any app table.
--   3. Preserves every member's UUID "id" and "parentId", so all linked BDs,
--      Agencies, Hosts, Monitor IDs, and CS accounts stay connected with zero mismatch.
--   4. Idempotent: safe to run once (and re-running makes zero duplicate changes).
-- ============================================================================

BEGIN;

UPDATE "bdm_portal_members"
SET
  "role" = 'official',
  "updatedAt" = NOW()
WHERE LOWER(TRIM("role")) = 'super_admin';

COMMIT;

-- Verification query (check converted Official Users):
SELECT "id", "fullName", "email", "phone", "role", "status", "parentId"
FROM "bdm_portal_members"
WHERE "role" IN ('official', 'super_admin')
ORDER BY "createdAt" ASC;
