# Daily Maintenance Checklist

This feature extends the existing pnpm/Turborepo monorepo. The UI is available at `/daily-checklist` for ADMIN and USER accounts; the existing USER dashboard redirects there.

## Setup

1. Install the existing workspace dependencies with `pnpm install --frozen-lockfile`.
2. Copy `apps/api/.env.example` to `apps/api/.env` and configure your own PostgreSQL URL, JWT secret and frontend origins. The template's web dev server uses port 3000, so set `FRONTEND_URL=http://localhost:3000` and `FRONTEND_LAN_URL=http://localhost:3000` for a local test. Keep the production secret and origins appropriate to your deployment.
3. Copy `apps/web/.env.example` to `apps/web/.env` and set `NEXT_PUBLIC_BACKEND_LAN_URL=http://localhost:5000` (and `NEXT_PUBLIC_BACKEND_APP_URL=http://localhost:5000` if used).
4. Apply the included migration and generate the client (backup an existing database first):

   ```sh
   pnpm --filter api exec prisma migrate deploy
   pnpm --filter api generate
   pnpm --filter @repo/shared build
   ```

5. For a new database, seed the roles/permissions and create the initial administrator using the existing commands. Configure `INITIAL_ADMIN_USERNAME`, `INITIAL_ADMIN_PASSWORD` and optionally `INITIAL_ADMIN_EMAIL` in the API environment first:

   ```sh
   pnpm --filter api exec prisma db seed
   pnpm --filter api setup:admin
   ```

6. Start the workspace with `pnpm dev` or run the API and web separately.

Existing users are not assigned a made-up department during migration. In **Management → Users**, edit existing user accounts and set their department. A new user requires a department. The bootstrap administrator can open Management before assignment; assign their own department if they also need to add checklist entries.

## Checklist behavior

- **Add entry** creates one permit with one ID. The employee name defaults to the signed-in user's display name and can be edited without changing that account. Two permits can share a name and date.
- **Edit** opens the entire permit. Add or remove tasks and remarks, change the name or date, and save to update the same ID. **Delete** removes the entire permit after confirmation.
- **View** previews the selected permit. **Print** opens a new tab for its A4 landscape report. The list summarizes the statuses of its remarks.
- USER accounts can access only their own permits. ADMIN accounts can filter all departments by date and department and can edit only their own permits. Everyone sharing a login can access its permits. Employee names do not control access.
- **ADMIN → Daily Maintenance Checklist → Signatory settings** controls the Checked By and Approved By names and positions for every department. Employees see them on reports, including reprints. Reopen an existing preview to see updates. The migration copies one distinct nonempty active-admin configuration when available. If there are conflicting admin values or none, an admin must set them once. Legacy user columns remain for reference only.
- Upgrade: stop the old API and web app and back up PostgreSQL before running the migration in Setup. Old rows had no permit ID. The migration combines each previous report (same account, employee name, department, date) under its lowest row ID and keeps all remarks. Previously separate submissions with those same fields cannot be distinguished. Reopen reports from the list because old bookmarks for other rows may no longer resolve. Deploy web and API together.
- Fields: Employee name, Date, Task Name / Description, Yes, No, Remarks / Concerns, Status and Notes. An answer can be Yes, No or Not answered; statuses are Pending (default), In Development, Completed and For Review.
- Date is a PostgreSQL DATE rather than a timestamp. The initial date filter uses Asia/Manila. Clear the date field to see the full history. The list sorts automatically by date (and department for ADMIN).
- Department is captured from the authenticated user when a row is created. Reassigning an employee does not rewrite historical checklist records.
- User deletion is blocked while a checklist entry references that account, to avoid losing checklist history. Deactivate the account instead.

## API

All routes require cookie authentication and an ADMIN or USER role.

| Method | Route | Description |
|---|---|---|
| GET | /api/daily-checklist | List scoped rows; optional `date`, `department` (ADMIN only), `sort`, `page`, `limit` |
| GET / PUT | /api/daily-checklist/settings | ADMIN only. Read or replace the organization-wide checkedBy, checkedByPosition, approvedBy and approvedByPosition strings (up to 150 characters each) |
| GET | /api/daily-checklist/:id/report | One permit with current organization-wide signatories |
| POST | /api/daily-checklist | Create one permit |
| PUT | /api/daily-checklist/:id | Update an owned permit with the current version. Stale versions return 409. |
| DELETE | /api/daily-checklist/:id | Delete an owned permit and its contents |

The old batch endpoint is retired. Example create body (for PUT also include the last returned integer `version`):

```json
{
  "employeeName": "Alex Reyes",
  "date": "2026-12-22",
  "tasks": [{
    "taskName": "Project SSP",
    "rows": [
      {"answer": true, "remarks": "Design architecture", "status": "COMPLETED", "notes": ""},
      {"answer": null, "remarks": "Review sync", "status": "PENDING", "notes": ""}
    ]
  }]
}
```

Neither `userId` nor `department` is accepted in this body. Unauthorized record IDs return 404 to avoid revealing another user's records. Legacy administrative endpoints under `/api/auth` now also require ADMIN and ADMIN_MANAGE; the current access-control routes continue to work.

## Verification

```sh
pnpm --filter @repo/shared build
pnpm --filter api test:run
pnpm --filter api build
pnpm --filter web typecheck
pnpm --filter web build
```

For a manual access check, create two USER accounts in the same department and another in a different department. Add a record as each user. Confirm each USER only sees their own entries and the ADMIN sees all three, can filter by department/date, and cannot edit or delete another user's record. A user with no assigned department cannot create an entry.
