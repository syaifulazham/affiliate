-- DropIndex
DROP INDEX `user_sessions_token_idx` ON `user_sessions`;

-- AlterTable
ALTER TABLE `user_sessions` MODIFY `token` VARCHAR(500) NOT NULL,
    MODIFY `refreshToken` VARCHAR(500) NOT NULL;
