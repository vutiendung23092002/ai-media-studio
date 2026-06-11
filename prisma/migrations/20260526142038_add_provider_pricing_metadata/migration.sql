-- AlterTable
ALTER TABLE "ModelProviderConfig" ADD COLUMN "displayName" TEXT;
ALTER TABLE "ModelProviderConfig" ADD COLUMN "estimatedPrice" TEXT;
ALTER TABLE "ModelProviderConfig" ADD COLUMN "priceCurrency" TEXT;
ALTER TABLE "ModelProviderConfig" ADD COLUMN "pricePerImage" REAL;
ALTER TABLE "ModelProviderConfig" ADD COLUMN "priceUnit" TEXT;
ALTER TABLE "ModelProviderConfig" ADD COLUMN "qualityLabel" TEXT;
ALTER TABLE "ModelProviderConfig" ADD COLUMN "sortOrder" INTEGER;
