-- DropForeignKey
ALTER TABLE "nurse_profiles" DROP CONSTRAINT "nurse_profiles_userId_fkey";

-- AlterTable
ALTER TABLE "nurse_profiles" ALTER COLUMN "userId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "nurse_profiles" ADD CONSTRAINT "nurse_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
