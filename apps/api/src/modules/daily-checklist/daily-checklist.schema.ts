import { z } from "zod";
import { checklistBatchSchema, checklistSettingsSchema, checklistUpdateSchema, dailyChecklistQuerySchema } from "@repo/shared";

export const settingsRequestSchema = z.object({ body: checklistSettingsSchema });
export const listChecklistRequestSchema = z.object({ query: dailyChecklistQuerySchema });
export const createChecklistRequestSchema = z.object({ body: checklistBatchSchema });
const entryParams = z.object({ id: z.coerce.number().int().positive().max(2147483647) });
export const getChecklistReportRequestSchema = z.object({ params: entryParams });
export const updateChecklistRequestSchema = z.object({ params: entryParams, body: checklistUpdateSchema });
export const deleteChecklistRequestSchema = z.object({ params: entryParams });
