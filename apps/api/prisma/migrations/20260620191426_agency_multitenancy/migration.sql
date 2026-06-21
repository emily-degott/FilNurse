-- CreateEnum
CREATE TYPE "AgencyStatus" AS ENUM ('trial', 'active', 'suspended');

-- AlterEnum
ALTER TYPE "UserRole" ADD VALUE 'AGENCY_ADMIN';

-- AlterTable
ALTER TABLE "cases" ADD COLUMN     "agencyId" TEXT;

-- AlterTable
ALTER TABLE "documents" ADD COLUMN     "agencyId" TEXT;

-- AlterTable
ALTER TABLE "hospital_profiles" ADD COLUMN     "agencyId" TEXT;

-- AlterTable
ALTER TABLE "hospital_requirements" ADD COLUMN     "agencyId" TEXT;

-- AlterTable
ALTER TABLE "nurse_profiles" ADD COLUMN     "agencyId" TEXT;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "agencyId" TEXT;

-- CreateTable
CREATE TABLE "agencies" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "status" "AgencyStatus" NOT NULL DEFAULT 'trial',
    "plan" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agencies_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "cases_agencyId_idx" ON "cases"("agencyId");

-- CreateIndex
CREATE INDEX "documents_agencyId_idx" ON "documents"("agencyId");

-- CreateIndex
CREATE INDEX "hospital_profiles_agencyId_idx" ON "hospital_profiles"("agencyId");

-- CreateIndex
CREATE INDEX "hospital_requirements_agencyId_idx" ON "hospital_requirements"("agencyId");

-- CreateIndex
CREATE INDEX "nurse_profiles_agencyId_idx" ON "nurse_profiles"("agencyId");

-- CreateIndex
CREATE INDEX "users_agencyId_idx" ON "users"("agencyId");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_agencyId_fkey" FOREIGN KEY ("agencyId") REFERENCES "agencies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nurse_profiles" ADD CONSTRAINT "nurse_profiles_agencyId_fkey" FOREIGN KEY ("agencyId") REFERENCES "agencies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hospital_profiles" ADD CONSTRAINT "hospital_profiles_agencyId_fkey" FOREIGN KEY ("agencyId") REFERENCES "agencies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hospital_requirements" ADD CONSTRAINT "hospital_requirements_agencyId_fkey" FOREIGN KEY ("agencyId") REFERENCES "agencies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_agencyId_fkey" FOREIGN KEY ("agencyId") REFERENCES "agencies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cases" ADD CONSTRAINT "cases_agencyId_fkey" FOREIGN KEY ("agencyId") REFERENCES "agencies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
