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

- USER: list, create, edit, and delete only their own checklist rows; date filtering is available.
- ADMIN: view every user's rows, filter by department and date, and sort by department/date. An admin can also manage their own entries, but other users' entries are view-only.
- Select **View** for an in-page preview. **Print** opens a new tab and starts the browser print dialog using an A4 landscape layout. The report contains all matching entries, even those beyond the current list page.
- On shared accounts, enter the same full name consistently. Reports group by account, exact employee name (after whitespace normalization), department and date. Names do not control access. Everyone using the same login can read and change that account's entries and settings. Use separate logins for individual privacy.
- **Settings** controls the Checked By and Approved By names and positions on the account. These labels appear on all reports, including reprints of previous dates. They are not approval records.
- When upgrading, run the migrations and regenerate Prisma before starting the new API. Existing entries inherit their account's name. Edit those names if needed. Signatories start blank.
- Each record represents one checklist row. The UI visually groups consecutive rows with the same date, employee name, account, department and task name. In **Add entry**, enter the employee and date once. Use **Add remark** for another row under a task, or **Add task** for a different task. Every remark has its own answer, status and notes.
- **Edit** loads all remarks for the selected task across pages. Changes to the employee, date or task name apply to the entire task. Additional tasks and remarks are saved together. Remove unsaved rows in the form or delete a saved row from the checklist. If a colleague changes the task before you save, reopen Edit to see the latest rows.
- Fields: Employee name, Date, Task Name / Description, Yes, No, Remarks / Concerns, Status and Notes. An answer can be Yes, No or Not answered; statuses are Pending (default), In Development, Completed and For Review.
- Date is a PostgreSQL DATE rather than a timestamp. The initial date filter uses Asia/Manila. Clear the date field to see the full history. The list sorts automatically by date (and department for ADMIN).
- Department is captured from the authenticated user when a row is created. Reassigning an employee does not rewrite historical checklist records.
- User deletion is blocked while a checklist entry references that account, to avoid losing checklist history. Deactivate the account instead.

## API

All routes require cookie authentication and an ADMIN or USER role.

| Method | Route | Description |
|---|---|---|
| GET | /api/daily-checklist | List scoped rows; optional `date`, `department` (ADMIN only), `sort`, `page`, `limit` |
| GET / PUT | /api/daily-checklist/settings | Read or replace the signed-in account's checkedBy, checkedByPosition, approvedBy and approvedByPosition strings (up to 150 characters each) |
| GET | /api/daily-checklist/:id/report | Full printable report for the selected record’s employee, date and department; USER is scoped to their own records |
| POST | /api/daily-checklist/batch | Save employeeName, date and tasks together. Each task has a taskName and rows. Each row carries remarks, answer, status, notes and (when editing) original { id, updatedAt }. |
| POST | /api/daily-checklist | Add an entry for the authenticated user |
| PUT | /api/daily-checklist/:id | Replace an owned entry's editable fields |
| DELETE | /api/daily-checklist/:id | Delete an owned entry |

Single-row create and update bodies use the shared Zod schema:

```json
{
  "employeeName": "Alex Reyes",
  "date": "2026-12-22",
  "taskName": "PROJECT SSP — System Architecture",
  "answer": true,
  "remarks": "Design the SSP program architecture.",
  "status": "IN_DEVELOPMENT",
  "notes": ""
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
