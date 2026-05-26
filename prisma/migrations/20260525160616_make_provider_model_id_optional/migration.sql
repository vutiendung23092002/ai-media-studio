-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ModelProviderConfig" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "featureType" TEXT NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'openai',
    "endpointMode" TEXT NOT NULL DEFAULT 'api',
    "baseUrl" TEXT,
    "modelId" TEXT,
    "endpoint" TEXT,
    "requestTemplate" TEXT,
    "responsePath" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_ModelProviderConfig" ("baseUrl", "createdAt", "enabled", "endpoint", "endpointMode", "featureType", "id", "isDefault", "modelId", "provider", "requestTemplate", "responsePath", "updatedAt") SELECT "baseUrl", "createdAt", "enabled", "endpoint", "endpointMode", "featureType", "id", "isDefault", "modelId", "provider", "requestTemplate", "responsePath", "updatedAt" FROM "ModelProviderConfig";
DROP TABLE "ModelProviderConfig";
ALTER TABLE "new_ModelProviderConfig" RENAME TO "ModelProviderConfig";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
