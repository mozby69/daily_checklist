import { z } from "zod";

export const DEPARTMENTS = [
    "ACCOUNTING",
    "AUDIT",
    "CREDIT_AND_COLL",
    "FINANCIAL",
    "GRCD",
    "HROM",
    "MIS",
    "OPERATION",
    "PSPMI",
] as const;

export const departmentSchema = z.enum(DEPARTMENTS);
export type Department = z.infer<typeof departmentSchema>;

export const DEPARTMENT_LABELS: Record<Department, string> = {
    ACCOUNTING: "ACCOUNTING DEPARTMENT",
    AUDIT: "AUDIT DEPT",
    CREDIT_AND_COLL: "CREDIT AND COLL DEPT",
    FINANCIAL: "FINANCIAL DEPT",
    GRCD: "GRCD DEPT",
    HROM: "HROM DEPT",
    MIS: "MIS DEPT",
    OPERATION: "OPERATION DEPT",
    PSPMI: "PSPMI DEPT",
};

export const CHECKLIST_STATUSES = [
    "PENDING",
    "IN_DEVELOPMENT",
    "COMPLETED",
    "FOR_REVIEW",
] as const;

export const checklistStatusSchema = z.enum(CHECKLIST_STATUSES);
export type ChecklistStatus = z.infer<typeof checklistStatusSchema>;

export const CHECKLIST_STATUS_LABELS: Record<ChecklistStatus, string> = {
    PENDING: "Pending",
    IN_DEVELOPMENT: "In Development",
    COMPLETED: "Completed",
    FOR_REVIEW: "For Review",
};

const signatoryField = z.string().trim().max(150);
export const checklistSettingsSchema = z.strictObject({
    checkedBy: signatoryField,
    checkedByPosition: signatoryField,
    approvedBy: signatoryField,
    approvedByPosition: signatoryField,
});
export type ChecklistSettings = z.infer<typeof checklistSettingsSchema>;

export const dailyChecklistInputSchema = z.strictObject({
    employeeName: z.string().trim().min(1, "Name is required").max(150).transform(name => name.replace(/\s+/g, " ")),
    date: z.iso.date(),
    taskName: z.string().trim().min(1, "Task name is required").max(250),
    // null represents a row with neither Yes nor No checked.
    answer: z.boolean().nullable(),
    remarks: z.string().trim().max(2000),
    status: checklistStatusSchema,
    notes: z.string().trim().max(2000),
});

export type DailyChecklistInput = z.infer<typeof dailyChecklistInputSchema>;

export const dailyChecklistQuerySchema = z.strictObject({
    date: z.iso.date().optional(),
    department: departmentSchema.optional(),
    sort: z.enum(["date_asc", "date_desc", "department_asc", "department_desc"]).optional(),
    page: z.coerce.number().int().min(1).max(100000).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
});

export type DailyChecklistQuery = z.infer<typeof dailyChecklistQuerySchema>;

const remarkSchema = dailyChecklistInputSchema.pick({
    answer: true, remarks: true, status: true, notes: true,
});

export const checklistTasksSchema = z.array(z.strictObject({
    taskName: dailyChecklistInputSchema.shape.taskName,
    rows: z.array(remarkSchema).min(1),
})).min(1).superRefine((tasks, ctx) => {
    const names = new Set<string>();
    tasks.forEach(({ taskName }, index) => {
        if (names.has(taskName)) {
            ctx.addIssue({ code: "custom", path: [index, "taskName"], message: "Use Add remark under the existing task." });
        }
        names.add(taskName);
    });
});

export const checklistBatchSchema = dailyChecklistInputSchema.pick({
    employeeName: true, date: true,
}).extend({ tasks: checklistTasksSchema });

export const checklistUpdateSchema = checklistBatchSchema.extend({
    version: z.number().int().positive(),
});

export type ChecklistBatch = z.infer<typeof checklistBatchSchema>;
export type ChecklistUpdate = z.infer<typeof checklistUpdateSchema>;
