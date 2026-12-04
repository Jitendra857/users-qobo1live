-- ============================================================================
-- Qobo1live BDM / Global Portal Database Migration Script (PostgreSQL)
-- Safe & Idempotent: Only creates NEW additive tables; NEVER alters or drops
-- existing tables used by the main Admin Panel or Mobile App.
-- ============================================================================

-- 1. Hierarchy Portal Members (Country Manager / BDM, BD, Agency, CS, Monitor, Super Admin)
CREATE TABLE IF NOT EXISTS "bdm_portal_members" (
    "id"           TEXT NOT NULL,
    "username"     TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role"         TEXT NOT NULL DEFAULT 'bd',
    "fullName"     TEXT NOT NULL,
    "magicId"      TEXT,
    "country"      TEXT,
    "phone"        TEXT,
    "email"        TEXT,
    "parentId"     TEXT,
    "agencyId"     TEXT,
    "agencyCode"   TEXT,
    "docFront"     TEXT,
    "docBack"      TEXT,
    "status"       TEXT NOT NULL DEFAULT 'active',
    "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bdm_portal_members_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "bdm_portal_members_username_key"
    ON "bdm_portal_members"("username");

CREATE INDEX IF NOT EXISTS "bdm_portal_members_role_idx"
    ON "bdm_portal_members"("role");

CREATE INDEX IF NOT EXISTS "bdm_portal_members_parentId_idx"
    ON "bdm_portal_members"("parentId");

CREATE INDEX IF NOT EXISTS "bdm_portal_members_agencyCode_idx"
    ON "bdm_portal_members"("agencyCode");

-- 2. Anchor / Host Tag Assignments
CREATE TABLE IF NOT EXISTS "bdm_anchor_tags" (
    "id"             TEXT NOT NULL,
    "userId"         TEXT NOT NULL,
    "magicId"        TEXT,
    "tagName"        TEXT NOT NULL,
    "tagColor"       TEXT NOT NULL DEFAULT '#6366f1',
    "notes"          TEXT,
    "assignedById"   TEXT,
    "assignedByName" TEXT,
    "status"         TEXT NOT NULL DEFAULT 'active',
    "createdAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bdm_anchor_tags_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "bdm_anchor_tags_userId_idx"
    ON "bdm_anchor_tags"("userId");

-- 3. Users / Host / Agency / BD Hiring Requests
CREATE TABLE IF NOT EXISTS "bdm_hiring_requests" (
    "id"              TEXT NOT NULL,
    "applicantUserId" TEXT,
    "applicantName"   TEXT NOT NULL,
    "magicId"         TEXT,
    "targetRole"      TEXT NOT NULL DEFAULT 'host',
    "country"         TEXT,
    "phone"           TEXT,
    "whatsapp"        TEXT,
    "email"           TEXT,
    "agencyCode"      TEXT,
    "bdMemberId"      TEXT,
    "experience"      TEXT,
    "status"          TEXT NOT NULL DEFAULT 'pending',
    "reviewNote"      TEXT,
    "reviewedBy"      TEXT,
    "createdAt"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bdm_hiring_requests_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "bdm_hiring_requests_status_idx"
    ON "bdm_hiring_requests"("status");

-- 4. Room Sit Lock State (Voice Room Seat Lock Control)
CREATE TABLE IF NOT EXISTS "bdm_room_seat_locks" (
    "id"            TEXT NOT NULL,
    "roomId"        TEXT NOT NULL,
    "lockedSeats"   JSONB NOT NULL DEFAULT '[]'::jsonb,
    "lockAll"       BOOLEAN NOT NULL DEFAULT false,
    "reason"        TEXT,
    "updatedById"   TEXT,
    "updatedByName" TEXT,
    "createdAt"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bdm_room_seat_locks_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "bdm_room_seat_locks_roomId_key"
    ON "bdm_room_seat_locks"("roomId");
