-- CreateEnum
CREATE TYPE "InvoiceStatus" AS ENUM ('draft', 'sent', 'paid', 'overdue', 'cancelled');

-- CreateEnum
CREATE TYPE "RelationStatus" AS ENUM ('pending', 'active', 'paused', 'ended');

-- CreateEnum
CREATE TYPE "InquiryUrgency" AS ENUM ('low', 'medium', 'high');

-- CreateEnum
CREATE TYPE "InquiryStatus" AS ENUM ('open', 'acknowledged', 'declined', 'converted');

-- AlterTable
ALTER TABLE "agencies" ADD COLUMN     "address" TEXT,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "dmwLicenseExpiry" TIMESTAMP(3),
ADD COLUMN     "dmwLicenseNumber" TEXT,
ADD COLUMN     "foundedYear" INTEGER,
ADD COLUMN     "specializations" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "teamSize" INTEGER,
ADD COLUMN     "website" TEXT;

-- CreateTable
CREATE TABLE "invoices" (
    "id" TEXT NOT NULL,
    "agencyId" TEXT NOT NULL,
    "hospitalId" TEXT,
    "caseId" TEXT,
    "number" TEXT NOT NULL,
    "status" "InvoiceStatus" NOT NULL DEFAULT 'draft',
    "amountEur" DECIMAL(65,30) NOT NULL,
    "dueDate" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agency_hospital_relations" (
    "id" TEXT NOT NULL,
    "agencyId" TEXT NOT NULL,
    "hospitalProfileId" TEXT NOT NULL,
    "status" "RelationStatus" NOT NULL DEFAULT 'pending',
    "startDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agency_hospital_relations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hospital_inquiries" (
    "id" TEXT NOT NULL,
    "hospitalProfileId" TEXT NOT NULL,
    "agencyId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "specialty" TEXT,
    "urgency" "InquiryUrgency" NOT NULL DEFAULT 'medium',
    "status" "InquiryStatus" NOT NULL DEFAULT 'open',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hospital_inquiries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "invoices_number_key" ON "invoices"("number");

-- CreateIndex
CREATE INDEX "invoices_agencyId_idx" ON "invoices"("agencyId");

-- CreateIndex
CREATE INDEX "invoices_hospitalId_idx" ON "invoices"("hospitalId");

-- CreateIndex
CREATE INDEX "invoices_caseId_idx" ON "invoices"("caseId");

-- CreateIndex
CREATE INDEX "agency_hospital_relations_agencyId_idx" ON "agency_hospital_relations"("agencyId");

-- CreateIndex
CREATE INDEX "agency_hospital_relations_hospitalProfileId_idx" ON "agency_hospital_relations"("hospitalProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "agency_hospital_relations_agencyId_hospitalProfileId_key" ON "agency_hospital_relations"("agencyId", "hospitalProfileId");

-- CreateIndex
CREATE INDEX "hospital_inquiries_hospitalProfileId_idx" ON "hospital_inquiries"("hospitalProfileId");

-- CreateIndex
CREATE INDEX "hospital_inquiries_agencyId_idx" ON "hospital_inquiries"("agencyId");

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_agencyId_fkey" FOREIGN KEY ("agencyId") REFERENCES "agencies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "hospital_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "cases"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agency_hospital_relations" ADD CONSTRAINT "agency_hospital_relations_agencyId_fkey" FOREIGN KEY ("agencyId") REFERENCES "agencies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agency_hospital_relations" ADD CONSTRAINT "agency_hospital_relations_hospitalProfileId_fkey" FOREIGN KEY ("hospitalProfileId") REFERENCES "hospital_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hospital_inquiries" ADD CONSTRAINT "hospital_inquiries_hospitalProfileId_fkey" FOREIGN KEY ("hospitalProfileId") REFERENCES "hospital_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hospital_inquiries" ADD CONSTRAINT "hospital_inquiries_agencyId_fkey" FOREIGN KEY ("agencyId") REFERENCES "agencies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
