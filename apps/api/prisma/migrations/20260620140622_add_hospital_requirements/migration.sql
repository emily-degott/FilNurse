-- CreateEnum
CREATE TYPE "RequirementStatus" AS ENUM ('open', 'closed');

-- CreateTable
CREATE TABLE "hospital_requirements" (
    "id" TEXT NOT NULL,
    "hospitalProfileId" TEXT NOT NULL,
    "specialty" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "durationMonths" INTEGER,
    "desiredQualifications" TEXT,
    "status" "RequirementStatus" NOT NULL DEFAULT 'open',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hospital_requirements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "hospital_requirements_hospitalProfileId_idx" ON "hospital_requirements"("hospitalProfileId");

-- CreateIndex
CREATE INDEX "hospital_requirements_status_idx" ON "hospital_requirements"("status");

-- AddForeignKey
ALTER TABLE "hospital_requirements" ADD CONSTRAINT "hospital_requirements_hospitalProfileId_fkey" FOREIGN KEY ("hospitalProfileId") REFERENCES "hospital_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
