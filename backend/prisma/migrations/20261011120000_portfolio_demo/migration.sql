ALTER TABLE "User" ADD COLUMN "demoVisitorKey" TEXT, ADD COLUMN "demoExpiresAt" TIMESTAMP(3);
CREATE UNIQUE INDEX "User_demoVisitorKey_key" ON "User"("demoVisitorKey");
CREATE INDEX "User_demoExpiresAt_idx" ON "User"("demoExpiresAt");
CREATE TABLE "DemoBucket" (
  "key" TEXT PRIMARY KEY,
  "count" INTEGER NOT NULL DEFAULT 0,
  "resetAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "DemoBucket_resetAt_idx" ON "DemoBucket"("resetAt");
