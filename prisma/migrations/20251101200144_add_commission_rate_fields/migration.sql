-- AlterTable
ALTER TABLE `products` ADD COLUMN `baseCommissionRate` DECIMAL(5, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `maxCommissionRate` DECIMAL(5, 2) NULL,
    ADD COLUMN `minCommissionRate` DECIMAL(5, 2) NULL;
