import { AppError } from "@/errors/app-error";
import { ErrorCodes } from "@/errors/error-codes";
import type { AuthUser } from "@/modules/auth/auth.types";
import type { ChecklistBatch, ChecklistSettings, ChecklistUpdate, DailyChecklistQuery } from "@repo/shared";
import * as repository from "./daily-checklist.repository";

function isAdmin(actor: AuthUser) {
    if (!actor.roles.includes("ADMIN") && !actor.roles.includes("USER")) {
        throw new AppError("Forbidden", 403, ErrorCodes.FORBIDDEN);
    }
    return actor.roles.includes("ADMIN");
}

function requireAdmin(actor: AuthUser) {
    if (!isAdmin(actor)) throw new AppError("Forbidden", 403, ErrorCodes.FORBIDDEN);
}

export function getSettings(actor: AuthUser) {
    requireAdmin(actor);
    return repository.getSettings();
}

export function saveSettings(actor: AuthUser, settings: ChecklistSettings) {
    requireAdmin(actor);
    return repository.saveSettings(settings);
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

export function createChecklist(actor: AuthUser, input: ChecklistBatch) {
    isAdmin(actor);
    if (!actor.department) {
        throw new AppError("Assign a department to your account before adding a checklist entry.", 403, ErrorCodes.FORBIDDEN);
    }
    return repository.createChecklist(actor.id, actor.department, input);
}

export async function updateChecklist(actor: AuthUser, id: number, input: ChecklistUpdate) {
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
