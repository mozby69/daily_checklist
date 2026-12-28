import { z } from "zod";
import { checklistBatchSchema, checklistSettingsSchema, dailyChecklistInputSchema, dailyChecklistQuerySchema } from "@repo/shared";

export const settingsRequestSchema = z.object({ body: checklistSettingsSchema });
export const listChecklistRequestSchema = z.object({ query: dailyChecklistQuerySchema });
export const createChecklistRequestSchema = z.object({ body: dailyChecklistInputSchema });
const entryParams = z.object({ id: z.coerce.number().int().positive().max(2147483647) });
export const getChecklistReportRequestSchema = z.object({ params: entryParams });
export const updateChecklistRequestSchema = z.object({ params: entryParams, body: dailyChecklistInputSchema });
export const deleteChecklistRequestSchema = z.object({ params: entryParams });
export const saveBatchRequestSchema = z.object({ body: checklistBatchSchema });
