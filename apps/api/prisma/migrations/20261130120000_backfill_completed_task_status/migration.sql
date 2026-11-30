-- Backfill existing completed tasks
UPDATE `task`
SET `status` = 'DONE'
WHERE `completed` = true;
