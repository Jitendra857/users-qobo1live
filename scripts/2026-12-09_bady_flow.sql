-- ============================================================================
-- Qobo1live User Panel — Bady (BD) Flow Migration Script (Date: 2026-12-09)
-- Safe & Idempotent:
--   - Adds nullable "bady_id" column on "agencies" to link Agencies to Bady
--   - Adds optional review metadata columns on "bdm_portal_members"
--   - Zero destructive changes; safe for live Play Store app & existing Admin Panel
-- ============================================================================

BEGIN;

-- 1. Link Agencies directly to Bady (BD) ID
ALTER TABLE "agencies"
    ADD COLUMN IF NOT EXISTS "bady_id" TEXT;

CREATE INDEX IF NOT EXISTS "agencies_bady_id_idx"
    ON "agencies"("bady_id");

-- 2. Approval / Application metadata on bdm_portal_members (for Share-Link Bady Hiring)
ALTER TABLE "bdm_portal_members"
    ADD COLUMN IF NOT EXISTS "experience" TEXT;

ALTER TABLE "bdm_portal_members"
    ADD COLUMN IF NOT EXISTS "reviewedBy" TEXT;

ALTER TABLE "bdm_portal_members"
    ADD COLUMN IF NOT EXISTS "reviewedAt" TIMESTAMP(3);

COMMIT;
