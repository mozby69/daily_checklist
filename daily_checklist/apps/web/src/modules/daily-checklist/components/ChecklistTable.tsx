"use client";

import { Check, Eye, Pencil, Trash2 } from "lucide-react";
import { CHECKLIST_STATUS_LABELS, DEPARTMENT_LABELS, type ChecklistStatus, type DailyChecklist } from "@repo/shared";
import { Button } from "@/components/ui/button";

const statusStyles: Record<ChecklistStatus, string> = {
    PENDING: "bg-orange-100 text-orange-900",
    IN_DEVELOPMENT: "bg-blue-100 text-blue-800",
    COMPLETED: "bg-emerald-100 text-emerald-800",
    FOR_REVIEW: "bg-amber-100 text-amber-900",
};

const headers = ["Employee", "Date", "Task name / description", "Yes", "No", "Remarks / concerns", "Status", "Notes", "Actions"];
const cellClass = "border-b border-r border-slate-200 px-4 py-3 align-top text-sm";
const groupCellClass = "border-b border-r border-slate-200 bg-slate-100 px-4 py-3 align-middle text-sm";
function sameDateGroup(a: DailyChecklist, b: DailyChecklist) {
    return a.employeeName === b.employeeName && a.date === b.date && a.userId === b.userId && a.department === b.department;
}
function sameTaskGroup(a: DailyChecklist, b: DailyChecklist) {
    return sameDateGroup(a, b) && a.taskName === b.taskName;
}
function groupSpan(rows: DailyChecklist[], index: number, matches: (a: DailyChecklist, b: DailyChecklist) => boolean) {
    if (index > 0 && matches(rows[index - 1], rows[index])) return 0;
    let end = index + 1;
    while (end < rows.length && matches(rows[index], rows[end])) end++;
    return end - index;
}
type Props = {
    rows: DailyChecklist[];
    userId: number;
    isAdmin: boolean;
    isBusy: boolean;
    onView: (id: number) => void;
    onEdit: (entry: DailyChecklist) => void;
    onDelete: (entry: DailyChecklist) => void;
};

export default function ChecklistTable({ rows, userId, isAdmin, isBusy, onView, onEdit, onDelete }: Props) {
    const columns = isAdmin ? ["Department", ...headers] : headers;

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left">
                <thead>
                    <tr className="bg-[#344E66] text-white">
                        {columns.map((header) => (
                            <th key={header} scope="col" className={`whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide ${header === "Yes" || header === "No" ? "text-center" : ""}`}>{header}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.length === 0 ? (
                        <tr><td colSpan={columns.length} className="px-4 py-16 text-center text-sm text-slate-500">No checklist entries match the selected filters.</td></tr>
                    ) : rows.map((row, i) => (
                        <tr key={row.id} className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                            {isAdmin && <td className={`${cellClass} min-w-36 text-xs font-medium text-slate-700`}>{DEPARTMENT_LABELS[row.department]}</td>}
                            {groupSpan(rows, i, sameDateGroup) > 0 &&
                                <td rowSpan={groupSpan(rows, i, sameDateGroup)} className={`${groupCellClass} min-w-32 font-medium break-words text-slate-800`}>
                                    {row.employeeName}
                                    {isAdmin && row.ownerName !== row.employeeName && <div className="mt-1 text-xs font-normal text-slate-500">Account: {row.ownerName}</div>}
                                </td>}
                            {groupSpan(rows, i, sameDateGroup) > 0 &&
                                <td rowSpan={groupSpan(rows, i, sameDateGroup)} className={`${groupCellClass} whitespace-nowrap font-medium text-slate-600`}>{row.date}</td>}
                            {groupSpan(rows, i, sameTaskGroup) > 0 &&
                                <td rowSpan={groupSpan(rows, i, sameTaskGroup)} className={`${groupCellClass} min-w-44 whitespace-pre-wrap font-semibold text-[#14243B] break-words`}>{row.taskName}</td>}
                            <td className={`${cellClass} text-center text-emerald-700`}>{row.answer === true && <Check aria-label="Yes" className="mx-auto size-5" />}</td>
                            <td className={`${cellClass} text-center text-red-600`}>{row.answer === false && <Check aria-label="No" className="mx-auto size-5" />}</td>
                            <td className={`${cellClass} min-w-56 whitespace-pre-wrap text-slate-700 break-words`}>{row.remarks || "—"}</td>
                            <td className={`${cellClass} whitespace-nowrap`}>
                                <span className={`inline-flex rounded-md px-2.5 py-1.5 text-xs font-semibold ${statusStyles[row.status]}`}>{CHECKLIST_STATUS_LABELS[row.status]}</span>
                            </td>
                            <td className={`${cellClass} min-w-36 whitespace-pre-wrap text-slate-600 break-words`}>{row.notes || "—"}</td>
                            <td className="border-b border-slate-200 px-3 py-2 align-top">
                                <div className="flex items-center gap-1">
                                    <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5 text-sky-700" onClick={() => onView(row.id)} aria-haspopup="dialog">
                                        <Eye className="size-4" /> View
                                    </Button>
                                    {row.userId === userId && <>
                                        <Button variant="ghost" size="icon" aria-label={`Edit ${row.taskName}`} title="Edit entry" disabled={isBusy} onClick={() => onEdit(row)}><Pencil className="size-4 text-sky-700" /></Button>
                                        <Button variant="ghost" size="icon" aria-label={`Delete ${row.taskName}`} title="Delete entry" disabled={isBusy} onClick={() => onDelete(row)}><Trash2 className="size-4 text-red-600" /></Button>
                                    </>}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
