-- Each invoice can carry its own currency (null = use the business currency).
ALTER TABLE "Invoice" ADD COLUMN IF NOT EXISTS "currency" TEXT;

-- Optional number-format override per business (null = automatic per currency).
ALTER TABLE "BusinessSettings" ADD COLUMN IF NOT EXISTS "numberLocale" TEXT;

-- New businesses default to USD; existing rows keep their currency.
ALTER TABLE "BusinessSettings" ALTER COLUMN "currency" SET DEFAULT 'USD';
