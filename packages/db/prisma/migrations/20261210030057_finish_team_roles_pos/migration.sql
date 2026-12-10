/*
  Warnings:

  - A unique constraint covering the columns `[teamId,position]` on the table `TeamRole` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "TeamRole" ADD COLUMN     "position" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE UNIQUE INDEX "TeamRole_teamId_position_key" ON "TeamRole"("teamId", "position");
