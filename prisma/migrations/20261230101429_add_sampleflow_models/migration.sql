-- CreateTable
CREATE TABLE "SampleRequest" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "productTitle" TEXT NOT NULL,
    "variantTitle" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "customerName" TEXT NOT NULL,
    "customerEmail" TEXT NOT NULL,
    "customerPhone" TEXT,
    "shippingAddress" TEXT NOT NULL,
    "customerMessage" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SampleRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductSampleConfig" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "sampleEnabled" BOOLEAN NOT NULL DEFAULT true,
    "maxSampleQuantity" INTEGER NOT NULL DEFAULT 2,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductSampleConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShopSettings" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "buttonText" TEXT NOT NULL DEFAULT 'Request a Sample',
    "buttonBgColor" TEXT NOT NULL DEFAULT '#008060',
    "buttonTextColor" TEXT NOT NULL DEFAULT '#ffffff',
    "buttonSize" TEXT NOT NULL DEFAULT 'Medium',
    "buttonAlignment" TEXT NOT NULL DEFAULT 'Left',
    "popupHeading" TEXT NOT NULL DEFAULT 'Request a Product Sample',
    "popupDescription" TEXT NOT NULL DEFAULT 'Enter your details below and we will review your sample request shortly.',
    "popupBgColor" TEXT NOT NULL DEFAULT '#ffffff',
    "popupBorderRadius" INTEGER NOT NULL DEFAULT 12,
    "showCloseButton" BOOLEAN NOT NULL DEFAULT true,
    "submitButtonText" TEXT NOT NULL DEFAULT 'Submit Sample Request',
    "successMessage" TEXT NOT NULL DEFAULT 'Thank you! Your sample request has been received.',
    "showCustomerMessage" BOOLEAN NOT NULL DEFAULT true,
    "storeDisplayName" TEXT NOT NULL DEFAULT 'SampleFlow Store',
    "defaultStatus" TEXT NOT NULL DEFAULT 'Pending',
    "maxSampleQuantity" INTEGER NOT NULL DEFAULT 3,
    "sampleRequestsEnabled" BOOLEAN NOT NULL DEFAULT true,
    "notifyNewRequest" BOOLEAN NOT NULL DEFAULT true,
    "notifyApprovedRequest" BOOLEAN NOT NULL DEFAULT true,
    "notifyRejectedRequest" BOOLEAN NOT NULL DEFAULT false,
    "dateFormat" TEXT NOT NULL DEFAULT 'MMM DD, YYYY',
    "currencyFormat" TEXT NOT NULL DEFAULT 'USD ($)',
    "showConfirmationMessages" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShopSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SampleRequest_shop_idx" ON "SampleRequest"("shop");

-- CreateIndex
CREATE INDEX "SampleRequest_shop_status_idx" ON "SampleRequest"("shop", "status");

-- CreateIndex
CREATE INDEX "SampleRequest_shop_createdAt_idx" ON "SampleRequest"("shop", "createdAt");

-- CreateIndex
CREATE INDEX "ProductSampleConfig_shop_idx" ON "ProductSampleConfig"("shop");

-- CreateIndex
CREATE UNIQUE INDEX "ProductSampleConfig_shop_productId_key" ON "ProductSampleConfig"("shop", "productId");

-- CreateIndex
CREATE UNIQUE INDEX "ShopSettings_shop_key" ON "ShopSettings"("shop");
