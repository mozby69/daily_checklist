import { AppError } from "@/errors/app-error";
import { ErrorCodes } from "@/errors/error-codes";
import { prisma } from "@/lib/database/prisma";
import { checklistTasksSchema } from "@repo/shared";
import { Prisma } from "../../../generated/prisma/client";
import type { ChecklistBatch, ChecklistSettings, DailyChecklist, ChecklistUpdate, DailyChecklistQuery, DailyChecklistReport, Department } from "@repo/shared";

const settingsSelect = {
    checkedBy: true,
    checkedByPosition: true,
    approvedBy: true,
    approvedByPosition: true,
} as const satisfies Prisma.UserSelect;

export function getSettings(id: number) {
    return prisma.user.findUniqueOrThrow({ where: { id }, select: settingsSelect });
}

export function saveSettings(id: number, settings: ChecklistSettings) {
    return prisma.user.update({ where: { id }, data: settings, select: settingsSelect });
}

const includeOwner = {
    user: { select: { name: true } },
} as const satisfies Prisma.DailyChecklistInclude;

type ChecklistRow = Prisma.DailyChecklistGetPayload<{ include: typeof includeOwner }>;

const mapChecklist = (row: ChecklistRow): DailyChecklist => ({
    id: row.id,
    userId: row.userId,
    ownerName: row.user.name,
    employeeName: row.employeeName,
    department: row.department,
    date: row.date.toISOString().slice(0, 10),
    tasks: checklistTasksSchema.parse(row.tasks),
    version: row.version,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
});

const toDate = (date: string) => new Date(`${date}T00:00:00.000Z`);
const toData = (input: ChecklistBatch) => ({
    employeeName: input.employeeName,
    tasks: input.tasks,
    date: toDate(input.date),
});

export async function findChecklists(query: DailyChecklistQuery, ownerId?: number) {
    const { page = 1, limit = 25, date, department, sort = "date_desc" } = query;

    const where: Prisma.DailyChecklistWhereInput = {
        ...(ownerId !== undefined && { userId: ownerId }),
        ...(date && { date: toDate(date) }),
        ...(department && { department }),
    };

    const orderBy: Prisma.DailyChecklistOrderByWithRelationInput[] =
        sort === "department_asc" || sort === "department_desc"
            ? [{ department: sort === "department_asc" ? "asc" : "desc" }, { date: "desc" }]
            : [{ date: sort === "date_asc" ? "asc" : "desc" }, { department: "asc" }];

    orderBy.push({ id: "desc" });

    const [rows, total] = await prisma.$transaction([
        prisma.dailyChecklist.findMany({
            where,
            include: includeOwner,
            orderBy,
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.dailyChecklist.count({ where }),
    ]);

    return {
        data: rows.map(mapChecklist),
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
}

export async function findChecklistReport(id: number, ownerId?: number): Promise<DailyChecklistReport | null> {
    const permit = await prisma.dailyChecklist.findFirst({
        where: { id, ...(ownerId !== undefined && { userId: ownerId }) },
        include: { user: { select: { name: true, ...settingsSelect } } },
    });
    if (!permit) return null;
    const { checkedBy, checkedByPosition, approvedBy, approvedByPosition } = permit.user;
    return { ...mapChecklist(permit), settings: { checkedBy, checkedByPosition, approvedBy, approvedByPosition } };
}

export async function createChecklist(userId: number, department: Department, input: ChecklistBatch) {
    // Owner and department come from the authenticated account, never the request body.
    return mapChecklist(await prisma.dailyChecklist.create({
        data: { ...toData(input), userId, department },
        include: includeOwner,
    }));
}

export async function updateOwnedChecklist(id: number, userId: number, input: ChecklistUpdate) {
    try {
        return mapChecklist(await prisma.dailyChecklist.update({
            where: { id, userId, version: input.version },
            data: { ...toData(input), version: { increment: 1 } },
            include: includeOwner,
        }));
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            const owned = await prisma.dailyChecklist.findFirst({ where: { id, userId }, select: { id: true } });
            if (owned) {
                throw new AppError("This permit changed. Reopen Edit to load the latest version.", 409, ErrorCodes.CHECKLIST_CONFLICT);
            }
            return null;
        }
        throw error;
    }
}

export async function deleteOwnedChecklist(id: number, userId: number) {
    const result = await prisma.dailyChecklist.deleteMany({ where: { id, userId } });
    return result.count === 1;
}
