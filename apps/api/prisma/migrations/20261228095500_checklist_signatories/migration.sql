BEGIN;
ALTER TYPE "ChecklistStatus" ADD VALUE 'PENDING';

ALTER TABLE "users"
    ADD COLUMN "checked_by" VARCHAR(150) NOT NULL DEFAULT '',
    ADD COLUMN "checked_by_position" VARCHAR(150) NOT NULL DEFAULT '',
    ADD COLUMN "approved_by" VARCHAR(150) NOT NULL DEFAULT '',
    ADD COLUMN "approved_by_position" VARCHAR(150) NOT NULL DEFAULT '';

-- Preserve the name previously shown on reports for pre-existing rows.
ALTER TABLE "daily_checklists" ADD COLUMN "employee_name" VARCHAR(150);
UPDATE "daily_checklists" AS d SET "employee_name" = u."name"
FROM "users" AS u WHERE d."user_id" = u."user_id";
ALTER TABLE "daily_checklists" ALTER COLUMN "employee_name" SET NOT NULL;
COMMIT;
