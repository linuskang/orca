-- AlterTable
ALTER TABLE "passkey" ADD COLUMN     "lastUsed" TIMESTAMPTZ(3),
ADD COLUMN     "updatedAt" TIMESTAMPTZ(3);
