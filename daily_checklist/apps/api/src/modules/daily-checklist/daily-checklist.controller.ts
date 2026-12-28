import type { Request, Response } from "express";
import type { ZodType } from "zod";
import { AppError } from "@/errors/app-error";
import { ErrorCodes } from "@/errors/error-codes";
import { sendSuccess } from "@/lib/http/response";
import * as service from "./daily-checklist.service";
import {
    settingsRequestSchema,
    saveBatchRequestSchema,
    listChecklistRequestSchema,
    getChecklistReportRequestSchema,
    createChecklistRequestSchema,
    updateChecklistRequestSchema,
    deleteChecklistRequestSchema,
} from "./daily-checklist.schema";

function parse<T>(schema: ZodType<T>, value: unknown): T {
    const result = schema.safeParse(value);
    if (!result.success) {
        throw new AppError(result.error.issues[0]?.message ?? "Validation failed", 400, ErrorCodes.VALIDATION_ERROR);
    }
    return result.data;
}

function actor(req: Request) {
    if (!req.user) {
        throw new AppError("Unauthorized", 401, ErrorCodes.UNAUTHORIZED);
    }
    return req.user;
}

export async function getSettingsController(req: Request, res: Response) {
    return sendSuccess(res, await service.getSettings(actor(req)));
}

export async function saveSettingsController(req: Request, res: Response) {
    const { body } = parse(settingsRequestSchema, { body: req.body });
    return sendSuccess(res, await service.saveSettings(actor(req), body));
}

export async function listChecklistController(req: Request, res: Response) {
    const { query } = parse(listChecklistRequestSchema, { query: req.query });
    const result = await service.getChecklists(actor(req), query);
    return sendSuccess(res, result.data, { pagination: result.pagination });
}

export async function getChecklistReportController(req: Request, res: Response) {
    const { params } = parse(getChecklistReportRequestSchema, { params: req.params });
    return sendSuccess(res, await service.getChecklistReport(actor(req), params.id));
}

export async function createChecklistController(req: Request, res: Response) {
    const { body } = parse(createChecklistRequestSchema, { body: req.body });
    const result = await service.createChecklist(actor(req), body);
    return sendSuccess(res, result, { statusCode: 201, message: "Checklist entry added" });
}

export async function updateChecklistController(req: Request, res: Response) {
    const { params, body } = parse(updateChecklistRequestSchema, { params: req.params, body: req.body });
    const result = await service.updateChecklist(actor(req), params.id, body);
    return sendSuccess(res, result, { message: "Checklist entry updated" });
}

export async function deleteChecklistController(req: Request, res: Response) {
    const { params } = parse(deleteChecklistRequestSchema, { params: req.params });
    await service.deleteChecklist(actor(req), params.id);
    return sendSuccess(res, null, { message: "Checklist entry deleted" });
}

export async function saveBatchController(req: Request, res: Response) {
    const { body } = parse(saveBatchRequestSchema, { body: req.body });
    return sendSuccess(res, await service.saveBatch(actor(req), body));
}
