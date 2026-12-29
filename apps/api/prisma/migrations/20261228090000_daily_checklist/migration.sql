CREATE TYPE "Department" AS ENUM (
    'ACCOUNTING', 'AUDIT', 'CREDIT_AND_COLL', 'FINANCIAL', 'GRCD',
    'HROM', 'MIS', 'OPERATION', 'PSPMI'
);

CREATE TYPE "ChecklistStatus" AS ENUM (
    'IN_DEVELOPMENT', 'COMPLETED', 'FOR_REVIEW'
);

-- Keep existing accounts intact. An administrator must assign their department
-- before they can submit checklist entries.
ALTER TABLE "users" ADD COLUMN "department" "Department";

CREATE TABLE "daily_checklists" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "department" "Department" NOT NULL,
    "date" DATE NOT NULL,
    "task_name" VARCHAR(250) NOT NULL,
    "answer" BOOLEAN,
    "remarks" TEXT NOT NULL,
    "status" "ChecklistStatus" NOT NULL,
    "notes" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "daily_checklists_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "daily_checklists_user_id_date_idx" ON "daily_checklists"("user_id", "date");
CREATE INDEX "daily_checklists_department_date_idx" ON "daily_checklists"("department", "date");
CREATE INDEX "daily_checklists_date_idx" ON "daily_checklists"("date");

ALTER TABLE "daily_checklists" ADD CONSTRAINT "daily_checklists_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;
