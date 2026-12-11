-- ============================================================================
-- Qobo1live User Portal — Dummy Test Data Seed (Date: 2026-12-11)
-- Safe & Idempotent: Uses fixed 'test-*' IDs & '9999000101..106' phones only.
-- Never modifies existing live Play Store users or real agencies.
-- Password for ALL dummy portal logins: 123456
-- ============================================================================

BEGIN;

-- Ensure optional bady_id column exists on agencies
ALTER TABLE "agencies" ADD COLUMN IF NOT EXISTS "bady_id" TEXT;

-- 1. Dummy Super Admin (Mobile: 9999000101 | Pass: 123456)
INSERT INTO "bdm_portal_members" (
    "id", "username", "passwordHash", "role", "fullName", "country", "phone", "email", "status", "createdAt", "updatedAt"
) VALUES (
    'test-sa-001',
    'test_super_admin',
    '$2b$10$GEfdpbmPZ0MhrxLwBGrT8.j7mo5Hl.IAllLL/vXSo7jau7rfPqbyO',
    'super_admin',
    'Test Super Admin',
    'India',
    '9999000101',
    'test.sa@qobo1live.in',
    'active',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
) ON CONFLICT ("id") DO NOTHING;

-- 2. Dummy Bady / BD under Test Super Admin (Mobile: 9999000102 | Pass: 123456)
INSERT INTO "bdm_portal_members" (
    "id", "username", "passwordHash", "role", "fullName", "country", "phone", "email", "parentId", "status", "createdAt", "updatedAt"
) VALUES (
    'test-bady-001',
    'test_bady',
    '$2b$10$GEfdpbmPZ0MhrxLwBGrT8.j7mo5Hl.IAllLL/vXSo7jau7rfPqbyO',
    'bd',
    'Test Bady',
    'India',
    '9999000102',
    'test.bady@qobo1live.in',
    'test-sa-001',
    'active',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
) ON CONFLICT ("id") DO NOTHING;

-- 3. Dummy Agency (Code: 9901) linked to Test Bady + Agency Login (Mobile: 9999000103 | Pass: 123456)
INSERT INTO "agencies" (
    "id", "name", "code", "commissionRate", "status", "country", "invitedBy", "bady_id", "rewardClaimed", "createdAt", "updatedAt"
) VALUES (
    'test-agency-001',
    'Test Star Agency',
    '9901',
    0.10,
    'active',
    'India',
    'test-bady-001',
    'test-bady-001',
    false,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
) ON CONFLICT ("code") DO NOTHING;

INSERT INTO "bdm_portal_members" (
    "id", "username", "passwordHash", "role", "fullName", "country", "phone", "email", "parentId", "agencyId", "agencyCode", "status", "createdAt", "updatedAt"
) VALUES (
    'test-agency-member-001',
    'test_agency_9901',
    '$2b$10$GEfdpbmPZ0MhrxLwBGrT8.j7mo5Hl.IAllLL/vXSo7jau7rfPqbyO',
    'agency',
    'Test Agency Holder',
    'India',
    '9999000103',
    'test.agency@qobo1live.in',
    'test-bady-001',
    'test-agency-001',
    '9901',
    'active',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
) ON CONFLICT ("id") DO NOTHING;

-- 4. Dummy Host User + Approved Host Application (Mobile: 9999000104 | Agency: 9901 | Beans: 25000)
INSERT INTO "users" (
    "id", "name", "phone", "role", "password", "authType", "country", "agencyCode", "diamonds", "status", "createdAt", "updatedAt"
) VALUES (
    'test-host-user-001',
    'Test Host Riya',
    '9999000104',
    'host',
    '$2b$10$GEfdpbmPZ0MhrxLwBGrT8.j7mo5Hl.IAllLL/vXSo7jau7rfPqbyO',
    'phone',
    'India',
    '9901',
    25000,
    'active',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
) ON CONFLICT ("phone") DO NOTHING;

INSERT INTO "host_applications" (
    "id", "userId", "hostName", "whatsapp", "realPhoto", "country", "agencyCode", "status", "rewardClaimed", "createdAt", "updatedAt"
)
SELECT
    'test-host-app-001',
    u."id",
    'Test Host Riya',
    '9999000104',
    '/uploads/avatars/default_avatar.jpg',
    'India',
    '9901',
    'approved',
    false,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "users" u
WHERE u."phone" = '9999000104'
  AND NOT EXISTS (SELECT 1 FROM "host_applications" WHERE "id" = 'test-host-app-001');

-- 5. Dummy Monitor ID under Test Super Admin (Mobile: 9999000105 | Pass: 123456)
INSERT INTO "bdm_portal_members" (
    "id", "username", "passwordHash", "role", "fullName", "magicId", "country", "phone", "email", "parentId", "status", "createdAt", "updatedAt"
) VALUES (
    'test-monitor-001',
    'test_monitor',
    '$2b$10$GEfdpbmPZ0MhrxLwBGrT8.j7mo5Hl.IAllLL/vXSo7jau7rfPqbyO',
    'monitor',
    'Test Monitor ID',
    'MON001',
    'India',
    '9999000105',
    'test.monitor@qobo1live.in',
    'test-sa-001',
    'active',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
) ON CONFLICT ("id") DO NOTHING;

-- 6. Dummy CS Support under Test Super Admin (Mobile: 9999000106 | Pass: 123456)
INSERT INTO "bdm_portal_members" (
    "id", "username", "passwordHash", "role", "fullName", "country", "phone", "email", "parentId", "status", "createdAt", "updatedAt"
) VALUES (
    'test-cs-001',
    'test_cs_agent',
    '$2b$10$GEfdpbmPZ0MhrxLwBGrT8.j7mo5Hl.IAllLL/vXSo7jau7rfPqbyO',
    'cs',
    'Test CS Agent',
    'India',
    '9999000106',
    'test.cs@qobo1live.in',
    'test-sa-001',
    'active',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
) ON CONFLICT ("id") DO NOTHING;

-- 7. Dummy Active Voice Room (for testing Seat Lock & Monitor Close Room)
INSERT INTO "rooms" (
    "id", "title", "hostId", "type", "country", "seatConfig", "isPrivate", "status", "isSosTriggered", "joinApprovalRequired", "createdAt", "updatedAt"
)
SELECT
    'test-voice-room-001',
    'Test Voice Room (Seat Lock)',
    u."id",
    'audio',
    'India',
    8,
    false,
    'active',
    false,
    false,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "users" u
WHERE u."phone" = '9999000104'
  AND NOT EXISTS (SELECT 1 FROM "rooms" WHERE "id" = 'test-voice-room-001');

-- 8. Dummy Room Report (for testing Monitor & CS Reports Resolve)
INSERT INTO "reports" (
    "id", "roomId", "reporterId", "reason", "status", "createdAt"
)
SELECT
    'test-report-001',
    'test-voice-room-001',
    u."id",
    'Test report: Checking Monitor & CS report resolve flow',
    'pending',
    CURRENT_TIMESTAMP
FROM "users" u
WHERE u."phone" = '9999000104'
  AND EXISTS (SELECT 1 FROM "rooms" WHERE "id" = 'test-voice-room-001')
  AND NOT EXISTS (SELECT 1 FROM "reports" WHERE "id" = 'test-report-001');

-- 9. Dummy Help Ticket (for testing CS Activate & Resolve)
INSERT INTO "help_tickets" (
    "id", "userId", "subject", "description", "status", "createdAt", "updatedAt"
)
SELECT
    'test-help-ticket-001',
    u."id",
    'Test Unban / Support Ticket',
    'Dummy support ticket for testing CS Help Desk',
    'open',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "users" u
WHERE u."phone" = '9999000104'
  AND NOT EXISTS (SELECT 1 FROM "help_tickets" WHERE "id" = 'test-help-ticket-001');

-- 10. Dummy Pending Withdrawal Request (for testing CS Withdrawals Tracker)
INSERT INTO "withdrawal_requests" (
    "id", "userId", "amount", "status", "bankDetails", "createdAt", "updatedAt"
)
SELECT
    'test-withdrawal-001',
    u."id",
    5000,
    'pending',
    '{"method":"UPI","upi":"testhost@upi"}'::jsonb,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "users" u
WHERE u."phone" = '9999000104'
  AND NOT EXISTS (SELECT 1 FROM "withdrawal_requests" WHERE "id" = 'test-withdrawal-001');

COMMIT;

-- ============================================================================
-- CLEANUP QUERY (Run later whenever you want to remove all dummy test data):
-- DELETE FROM "bdm_room_seat_locks" WHERE "roomId" = 'test-voice-room-001';
-- DELETE FROM "withdrawal_requests" WHERE "id" = 'test-withdrawal-001';
-- DELETE FROM "help_tickets" WHERE "id" = 'test-help-ticket-001';
-- DELETE FROM "reports" WHERE "id" = 'test-report-001';
-- DELETE FROM "rooms" WHERE "id" = 'test-voice-room-001';
-- DELETE FROM "host_applications" WHERE "id" = 'test-host-app-001';
-- DELETE FROM "users" WHERE "phone" = '9999000104';
-- DELETE FROM "agencies" WHERE "code" = '9901';
-- DELETE FROM "bdm_portal_members" WHERE "id" IN ('test-sa-001','test-bady-001','test-agency-member-001','test-monitor-001','test-cs-001');
-- ============================================================================
