import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DailyChecklist, DailyChecklistInput } from "@repo/shared";
import { checklistBatchSchema, checklistSettingsSchema, dailyChecklistInputSchema, dailyChecklistQuerySchema } from "@repo/shared";
import type { AuthUser } from "@/modules/auth/auth.types";
import * as repository from "./daily-checklist.repository";
import * as service from "./daily-checklist.service";

vi.mock("./daily-checklist.repository", () => ({
    getSettings: vi.fn(),
    saveSettings: vi.fn(),
    saveBatch: vi.fn(),
    findChecklists: vi.fn(),
    findChecklistReport: vi.fn(),
    createChecklist: vi.fn(),
    updateOwnedChecklist: vi.fn(),
    deleteOwnedChecklist: vi.fn(),
}));

const user: AuthUser = {
    id: 10, name: "User One", username: "user.one", department: "MIS", roles: ["USER"], permissions: [],
};
const admin: AuthUser = { ...user, id: 20, roles: ["ADMIN"], department: "AUDIT" };
const input: DailyChecklistInput = {
    employeeName: "Employee One", date: "2026-12-22", taskName: "Project SSP", answer: null,
    remarks: "Design architecture", status: "IN_DEVELOPMENT", notes: "",
};
const settings = { checkedBy: "Supervisor", checkedByPosition: "Head", approvedBy: "Director", approvedByPosition: "CFO" };
const entry: DailyChecklist = {
    ...input, id: 1, userId: user.id, ownerName: user.name, department: "MIS",
    createdAt: "2026-12-22T00:00:00.000Z", updatedAt: "2026-12-22T00:00:00.000Z",
};

beforeEach(() => vi.resetAllMocks());

describe("checklist access policy", () => {
    it("always scopes a USER's list to their own ID, even when a department is supplied", async () => {
        await service.getChecklists(user, { department: "AUDIT", date: input.date });
        expect(repository.findChecklists).toHaveBeenCalledWith({ date: input.date, department: undefined }, 10);
    });

    it("lets ADMIN filter all users by department and date", async () => {
        const filters = { department: "MIS", date: input.date, sort: "department_asc" } as const;
        await service.getChecklists(admin, filters);
        expect(repository.findChecklists).toHaveBeenCalledWith(filters, undefined);
    });

    it("rejects actors without ADMIN or USER role", () => {
        expect(() => service.getChecklists({ ...user, roles: [] }, {})).toThrow("Forbidden");
        expect(repository.findChecklists).not.toHaveBeenCalled();
    });

    it("scopes printable reports by the authenticated USER", async () => {
        const report = { settings, employeeName: entry.employeeName, userId: user.id, ownerName: user.name, department: entry.department, date: entry.date, entries: [entry] };
        vi.mocked(repository.findChecklistReport).mockResolvedValue(report);
        await expect(service.getChecklistReport(user, entry.id)).resolves.toEqual(report);
        expect(repository.findChecklistReport).toHaveBeenCalledWith(entry.id, user.id);
    });

    it("allows administrators to view another employee's printable report", async () => {
        const report = { settings, employeeName: entry.employeeName, userId: user.id, ownerName: user.name, department: entry.department, date: entry.date, entries: [entry] };
        vi.mocked(repository.findChecklistReport).mockResolvedValue(report);
        await expect(service.getChecklistReport(admin, entry.id)).resolves.toEqual(report);
        expect(repository.findChecklistReport).toHaveBeenCalledWith(entry.id, undefined);
    });

    it("returns 404 for missing or non-owned reports without exposing their contents", async () => {
        vi.mocked(repository.findChecklistReport).mockResolvedValue(null);
        await expect(service.getChecklistReport(user, 99)).rejects.toMatchObject({ statusCode: 404 });
        expect(repository.findChecklistReport).toHaveBeenCalledWith(99, user.id);
    });

    it("rejects printable report requests from roles other than USER or ADMIN", async () => {
        await expect(service.getChecklistReport({ ...user, roles: [] }, 1)).rejects.toMatchObject({ statusCode: 403 });
        expect(repository.findChecklistReport).not.toHaveBeenCalled();
    });

    it("derives owner and department from the authenticated account", async () => {
        vi.mocked(repository.createChecklist).mockResolvedValue(entry);
        await expect(service.createChecklist(user, input)).resolves.toEqual(entry);
        expect(repository.createChecklist).toHaveBeenCalledWith(10, "MIS", input);
    });

    it("rejects creation until a department is assigned", () => {
        expect(() => service.createChecklist({ ...user, department: null }, input)).toThrow("Assign a department");
        expect(repository.createChecklist).not.toHaveBeenCalled();
    });

    it("passes the actor ID to the atomic update, not the supplied entry's owner", async () => {
        vi.mocked(repository.updateOwnedChecklist).mockResolvedValue(entry);
        await service.updateChecklist(user, 1, input);
        expect(repository.updateOwnedChecklist).toHaveBeenCalledWith(1, 10, input);
    });

    it("does not let a USER update another user's entry", async () => {
        vi.mocked(repository.updateOwnedChecklist).mockResolvedValue(null);
        await expect(service.updateChecklist(user, 99, input)).rejects.toMatchObject({ statusCode: 404 });
        expect(repository.updateOwnedChecklist).toHaveBeenCalledWith(99, 10, input);
    });

    it("does not let a USER delete another user's entry", async () => {
        vi.mocked(repository.deleteOwnedChecklist).mockResolvedValue(false);
        await expect(service.deleteChecklist(user, 99)).rejects.toMatchObject({ statusCode: 404 });
        expect(repository.deleteOwnedChecklist).toHaveBeenCalledWith(99, 10);
    });

    it("keeps ADMIN read-only for records owned by another account", async () => {
        vi.mocked(repository.updateOwnedChecklist).mockResolvedValue(null);
        vi.mocked(repository.deleteOwnedChecklist).mockResolvedValue(false);
        await expect(service.updateChecklist(admin, 1, input)).rejects.toMatchObject({ statusCode: 404 });
        await expect(service.deleteChecklist(admin, 1)).rejects.toMatchObject({ statusCode: 404 });
        expect(repository.updateOwnedChecklist).toHaveBeenCalledWith(1, 20, input);
        expect(repository.deleteOwnedChecklist).toHaveBeenCalledWith(1, 20);
    });

    it("allows deletion of an owned row", async () => {
        vi.mocked(repository.deleteOwnedChecklist).mockResolvedValue(true);
        await expect(service.deleteChecklist(user, 1)).resolves.toBeUndefined();
    });
});

describe("checklist contracts", () => {
    it("accepts Pending and normalizes employee names", () => {
        expect(dailyChecklistInputSchema.parse({ ...input, status: "PENDING", employeeName: "  Employee   One " }))
            .toMatchObject({ status: "PENDING", employeeName: "Employee One" });
        expect(dailyChecklistInputSchema.safeParse({ ...input, employeeName: " " }).success).toBe(false);
    });

    it.each([user, admin])("restricts settings to account $id", async (actor) => {
        await service.getSettings(actor);
        await service.saveSettings(actor, settings);
        expect(repository.getSettings).toHaveBeenCalledWith(actor.id);
        expect(repository.saveSettings).toHaveBeenCalledWith(actor.id, settings);
    });

    it("rejects account overrides and oversized signatories", () => {
        expect(checklistSettingsSchema.safeParse({ ...settings, userId: 123 }).success).toBe(false);
        expect(checklistSettingsSchema.safeParse({ ...settings, approvedBy: "X".repeat(151) }).success).toBe(false);
        expect(() => service.saveSettings({ ...user, roles: [] }, settings)).toThrow("Forbidden");
    });

    it.each([true, false, null])("accepts answer %s", (answer) => {
        expect(dailyChecklistInputSchema.parse({ ...input, answer }).answer).toBe(answer);
    });

    it("rejects spoofed ownership or department in request bodies", () => {
        expect(dailyChecklistInputSchema.safeParse({ ...input, userId: 20 }).success).toBe(false);
        expect(dailyChecklistInputSchema.safeParse({ ...input, department: "AUDIT" }).success).toBe(false);
    });

    it.each(["2026-02-30", "2026-12-32", "12/22/2026"])("rejects invalid dates %s", (date) => {
        expect(dailyChecklistInputSchema.safeParse({ ...input, date }).success).toBe(false);
    });

    it("rejects invalid status or task names", () => {
        expect(dailyChecklistInputSchema.safeParse({ ...input, status: "UNKNOWN" }).success).toBe(false);
        expect(dailyChecklistInputSchema.safeParse({ ...input, taskName: "  " }).success).toBe(false);
    });

    it("validates department, date, sort and bounded pagination", () => {
        expect(dailyChecklistQuerySchema.parse({ date: input.date, department: "MIS", page: "2", limit: "25" })).toMatchObject({ page: 2, limit: 25 });
        expect(dailyChecklistQuerySchema.safeParse({ limit: 1000 }).success).toBe(false);
        expect(dailyChecklistQuerySchema.safeParse({ department: "OTHER" }).success).toBe(false);
        expect(dailyChecklistQuerySchema.safeParse({ userId: 20 }).success).toBe(false);
    });
});

describe("multi-task checklist", () => {
    const { employeeName, date, taskName, ...row } = input;
    const original = { id: entry.id, updatedAt: entry.updatedAt };
    const batch = { employeeName, date, tasks: [
        { taskName, rows: [{ ...row, original }, { ...row, remarks: "Second step" }] },
        { taskName: "Documentation", rows: [{ ...row, answer: true }] },
    ] };

    it("saves existing and new remarks through the signed-in account", async () => {
        await service.saveBatch(user, checklistBatchSchema.parse(batch));
        expect(repository.saveBatch).toHaveBeenCalledWith(user.id, user.department, batch);
    });

    it("rejects unassigned additions and unauthorized roles", () => {
        expect(() => service.saveBatch({ ...user, department: null }, batch)).toThrow("department");
        expect(() => service.saveBatch({ ...user, roles: [] }, batch)).toThrow("Forbidden");
        expect(repository.saveBatch).not.toHaveBeenCalled();
    });

    it("rejects empty tasks, invalid remarks and duplicate task names", () => {
        for (const tasks of [[], [{ taskName, rows: [] }], [{ taskName: " ", rows: [row] }],
            [{ taskName, rows: [{ ...row, status: "Invalid" }] }], [batch.tasks[1], batch.tasks[1]]]) {
            expect(checklistBatchSchema.safeParse({ ...batch, tasks }).success).toBe(false);
        }
    });

    it("rejects invalid ownership fields and reused row IDs", () => {
        const existing = { ...row, original };
        for (const rows of [[{ ...row, userId: admin.id }], [existing, existing], [{ ...row, department: "MIS" }]]) {
            expect(checklistBatchSchema.safeParse({ ...batch, tasks: [{ taskName, rows }] }).success).toBe(false);
        }
    });
});
