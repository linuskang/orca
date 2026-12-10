-- CreateIndex
CREATE INDEX "TeamInvitation_teamId_email_expiresAt_idx" ON "TeamInvitation"("teamId", "email", "expiresAt");
