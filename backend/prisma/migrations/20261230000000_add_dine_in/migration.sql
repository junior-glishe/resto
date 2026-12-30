-- AlterEnum
ALTER TYPE "OrderMode" ADD VALUE 'DINE_IN';

-- AlterTable
ALTER TABLE "orders" ADD COLUMN "table_number" VARCHAR(20);
