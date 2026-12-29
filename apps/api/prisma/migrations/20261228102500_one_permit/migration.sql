BEGIN;
LOCK TABLE "daily_checklists" IN ACCESS EXCLUSIVE MODE;

-- The legacy report key is the only available grouping for pre-permit rows.
-- Preserve the oldest ID and the previous report's task and remark order.
CREATE TEMP TABLE permit_import ON COMMIT DROP AS
WITH task_groups AS (
    SELECT user_id, department, date, employee_name, task_name,
           min(id) AS first_id, min(created_at) AS created_at, max(updated_at) AS updated_at,
           jsonb_agg(jsonb_build_object(
               'answer', answer, 'remarks', remarks, 'status', status, 'notes', notes
           ) ORDER BY id) AS items
    FROM daily_checklists
    GROUP BY user_id, department, date, employee_name, task_name
)
SELECT min(first_id) AS id, min(created_at) AS created_at, max(updated_at) AS updated_at,
       jsonb_agg(jsonb_build_object('taskName', task_name, 'rows', items) ORDER BY task_name) AS tasks
FROM task_groups
GROUP BY user_id, department, date, employee_name;

DO $$
BEGIN
    IF (SELECT count(*) FROM daily_checklists) <>
       (SELECT coalesce(sum(jsonb_array_length(task->'rows')), 0)
        FROM permit_import CROSS JOIN LATERAL jsonb_array_elements(tasks) AS task) THEN
        RAISE EXCEPTION 'Checklist migration failed to preserve all remarks';
    END IF;
END $$;

ALTER TABLE daily_checklists ADD COLUMN tasks JSONB, ADD COLUMN version INTEGER NOT NULL DEFAULT 1;
UPDATE daily_checklists d
SET tasks = p.tasks, created_at = p.created_at, updated_at = p.updated_at
FROM permit_import p WHERE d.id = p.id;

DELETE FROM daily_checklists WHERE tasks IS NULL;
ALTER TABLE daily_checklists
    ALTER COLUMN tasks SET NOT NULL,
    DROP COLUMN task_name, DROP COLUMN answer, DROP COLUMN remarks,
    DROP COLUMN status, DROP COLUMN notes;
DROP TYPE "ChecklistStatus";
COMMIT;
