-- CreateEnum
CREATE TYPE "RecognitionApplicationStatus" AS ENUM ('NOT_STARTED', 'APPLICATION_SUBMITTED', 'CONFIRMATION_RECEIVED', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "VisaStatus" AS ENUM ('NOT_STARTED', 'APPLICATION_SUBMITTED', 'APPOINTMENT_SCHEDULED', 'APPROVED', 'REJECTED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "DocumentType" ADD VALUE 'apostille_translations';
ALTER TYPE "DocumentType" ADD VALUE 'recognition_application_confirmation';
ALTER TYPE "DocumentType" ADD VALUE 'employment_contract';
ALTER TYPE "DocumentType" ADD VALUE 'visa_application_confirmation';
ALTER TYPE "DocumentType" ADD VALUE 'health_insurance_proof';
ALTER TYPE "DocumentType" ADD VALUE 'housing_proof';

-- AlterTable
ALTER TABLE "documents" ADD COLUMN     "issuedAt" TIMESTAMP(3),
ADD COLUMN     "notes" TEXT;

-- AlterTable
ALTER TABLE "nurse_profiles" ADD COLUMN     "recognitionApplicationStatus" "RecognitionApplicationStatus" NOT NULL DEFAULT 'NOT_STARTED',
ADD COLUMN     "recognitionConfirmedAt" TIMESTAMP(3),
ADD COLUMN     "recognitionSubmittedAt" TIMESTAMP(3),
ADD COLUMN     "visaConfirmedAt" TIMESTAMP(3),
ADD COLUMN     "visaStatus" "VisaStatus" NOT NULL DEFAULT 'NOT_STARTED',
ADD COLUMN     "visaSubmittedAt" TIMESTAMP(3);
