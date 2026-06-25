-- Remove NURSE from UserRole enum (RA 8042 B2B-CRM pivot): no self-service
-- nurse accounts exist anymore, NurseProfile rows are agency-owned CRM data.
-- Postgres has no direct "DROP VALUE" for enums, so swap via a new type.
CREATE TYPE "UserRole_new" AS ENUM ('HOSPITAL_ADMIN', 'OPERATOR', 'AGENCY_ADMIN');
ALTER TABLE "users" ALTER COLUMN "role" TYPE "UserRole_new" USING ("role"::text::"UserRole_new");
ALTER TYPE "UserRole" RENAME TO "UserRole_old";
ALTER TYPE "UserRole_new" RENAME TO "UserRole";
DROP TYPE "UserRole_old";
