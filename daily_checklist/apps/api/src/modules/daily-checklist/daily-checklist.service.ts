import { AppError } from "@/errors/app-error";
import { ErrorCodes } from "@/errors/error-codes";
import type { AuthUser } from "@/modules/auth/auth.types";
import type { ChecklistBatch, ChecklistSettings, DailyChecklistInput, DailyChecklistQuery } from "@repo/shared";
import * as repository from "./daily-checklist.repository";

function isAdmin(actor: AuthUser) {
    if (!actor.roles.includes("ADMIN") && !actor.roles.includes("USER")) {
        throw new AppError("Forbidden", 403, ErrorCodes.FORBIDDEN);
    }
    return actor.roles.includes("ADMIN");
}

export function getSettings(actor: AuthUser) {
    isAdmin(actor);
    return repository.getSettings(actor.id);
}

export function saveSettings(actor: AuthUser, settings: ChecklistSettings) {
    isAdmin(actor);
    return repository.saveSettings(actor.id, settings);
}

export function getChecklists(actor: AuthUser, query: DailyChecklistQuery) {
    const admin = isAdmin(actor);

    // A regular user cannot choose a different department scope.
    const filters = admin ? query : { ...query, department: undefined };
    return repository.findChecklists(filters, admin ? undefined : actor.id);
}

export async function getChecklistReport(actor: AuthUser, id: number) {
    const admin = isAdmin(actor);
    const report = await repository.findChecklistReport(id, admin ? undefined : actor.id);
    if (!report) {
        throw new AppError("Checklist entry not found", 404, ErrorCodes.NOT_FOUND);
    }
    return report;
}

export function createChecklist(actor: AuthUser, input: DailyChecklistInput) {
    isAdmin(actor);
    if (!actor.department) {
        throw new AppError("Assign a department to your account before adding a checklist entry.", 403, ErrorCodes.FORBIDDEN);
    }
    return repository.createChecklist(actor.id, actor.department, input);
}

export async function updateChecklist(actor: AuthUser, id: number, input: DailyChecklistInput) {
    isAdmin(actor);
    const updated = await repository.updateOwnedChecklist(id, actor.id, input);
    if (!updated) {
        throw new AppError("Checklist entry not found", 404, ErrorCodes.NOT_FOUND);
    }
    return updated;
}

export async function deleteChecklist(actor: AuthUser, id: number) {
    isAdmin(actor);
    if (!(await repository.deleteOwnedChecklist(id, actor.id))) {
        throw new AppError("Checklist entry not found", 404, ErrorCodes.NOT_FOUND);
    }
}

export function saveBatch(actor: AuthUser, input: ChecklistBatch) {
    isAdmin(actor);
    const adding = input.tasks.some(task => task.rows.some(row => !row.original));
    if (adding && !actor.department) {
        throw new AppError("Assign a department before adding tasks or remarks.", 403, ErrorCodes.FORBIDDEN);
    }
    return repository.saveBatch(actor.id, actor.department, input);
}
