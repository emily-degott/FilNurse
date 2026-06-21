/*
  Warnings:

  - You are about to drop the column `department` on the `hospital_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `location` on the `hospital_profiles` table. All the data in the column will be lost.
  - The `languageLevel` column on the `nurse_profiles` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "LanguageLevel" AS ENUM ('A1', 'A2', 'B1', 'B2', 'C1', 'C2');

-- CreateEnum
CREATE TYPE "LanguageCertificateType" AS ENUM ('GOETHE', 'TELC', 'OESD', 'OTHER');

-- CreateEnum
CREATE TYPE "RecognitionStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'PARTIAL', 'FULL');

-- CreateEnum
CREATE TYPE "AdaptationMeasureRequired" AS ENUM ('UNKNOWN', 'NONE', 'ADAPTATION_COURSE', 'EXAM');

-- CreateEnum
CREATE TYPE "GermanFederalState" AS ENUM ('BADEN_WUERTTEMBERG', 'BAYERN', 'BERLIN', 'BRANDENBURG', 'BREMEN', 'HAMBURG', 'HESSEN', 'MECKLENBURG_VORPOMMERN', 'NIEDERSACHSEN', 'NORDRHEIN_WESTFALEN', 'RHEINLAND_PFALZ', 'SAARLAND', 'SACHSEN', 'SACHSEN_ANHALT', 'SCHLESWIG_HOLSTEIN', 'THUERINGEN');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "DocumentType" ADD VALUE 'prc_license';
ALTER TYPE "DocumentType" ADD VALUE 'transcript_of_records';
ALTER TYPE "DocumentType" ADD VALUE 'nbi_clearance';
ALTER TYPE "DocumentType" ADD VALUE 'nursing_board_certificate';
ALTER TYPE "DocumentType" ADD VALUE 'medical_fitness_certificate';
ALTER TYPE "DocumentType" ADD VALUE 'birth_certificate';

-- AlterTable
ALTER TABLE "hospital_profiles" DROP COLUMN "department",
DROP COLUMN "location",
ADD COLUMN     "address" TEXT,
ADD COLUMN     "bedCount" INTEGER,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "contactPersonRole" TEXT,
ADD COLUMN     "contactPhone" TEXT,
ADD COLUMN     "coversRelocationCosts" BOOLEAN,
ADD COLUMN     "departmentTypes" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "federalState" "GermanFederalState",
ADD COLUMN     "offersAdaptationProgram" BOOLEAN,
ADD COLUMN     "offersLanguageSupport" BOOLEAN;

-- AlterTable
ALTER TABLE "nurse_profiles" ADD COLUMN     "adaptationMeasureRequired" "AdaptationMeasureRequired" NOT NULL DEFAULT 'UNKNOWN',
ADD COLUMN     "languageCertificateType" "LanguageCertificateType",
ADD COLUMN     "passportExpiryDate" TIMESTAMP(3),
ADD COLUMN     "passportNumber" TEXT,
ADD COLUMN     "phoneNumber" TEXT,
ADD COLUMN     "prcLicenseExpiryDate" TIMESTAMP(3),
ADD COLUMN     "prcLicenseNumber" TEXT,
ADD COLUMN     "recognitionStatus" "RecognitionStatus" NOT NULL DEFAULT 'NOT_STARTED',
ADD COLUMN     "specialization" TEXT,
DROP COLUMN "languageLevel",
ADD COLUMN     "languageLevel" "LanguageLevel";

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "emailVerified" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "email_verification_tokens" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_verification_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "email_verification_tokens_tokenHash_key" ON "email_verification_tokens"("tokenHash");

-- CreateIndex
CREATE INDEX "email_verification_tokens_userId_idx" ON "email_verification_tokens"("userId");

-- AddForeignKey
ALTER TABLE "email_verification_tokens" ADD CONSTRAINT "email_verification_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
