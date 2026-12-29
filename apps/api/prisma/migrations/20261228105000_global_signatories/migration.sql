BEGIN;
CREATE TABLE checklist_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    checked_by VARCHAR(150) NOT NULL DEFAULT '',
    checked_by_position VARCHAR(150) NOT NULL DEFAULT '',
    approved_by VARCHAR(150) NOT NULL DEFAULT '',
    approved_by_position VARCHAR(150) NOT NULL DEFAULT ''
);
-- Do not promote employee-entered names into organization-wide signatures.
-- Copy an unambiguous existing admin configuration, otherwise start empty.
WITH previous AS (
    SELECT DISTINCT u.checked_by, u.checked_by_position, u.approved_by, u.approved_by_position
    FROM users u JOIN user_roles ur ON ur.user_id = u.user_id
    JOIN roles r ON r.role_id = ur.role_id
    WHERE u.is_active AND r.role_name = 'ADMIN'
      AND (u.checked_by <> '' OR u.approved_by <> '')
)
INSERT INTO checklist_settings (checked_by, checked_by_position, approved_by, approved_by_position)
SELECT * FROM previous WHERE (SELECT count(*) FROM previous) = 1;
INSERT INTO checklist_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
COMMIT;
