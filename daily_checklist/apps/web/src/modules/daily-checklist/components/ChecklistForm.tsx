"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    CHECKLIST_STATUSES,
    CHECKLIST_STATUS_LABELS,
    dailyChecklistInputSchema,
    type DailyChecklistInput,
} from "@repo/shared";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/FieldError";

const controlClass = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 disabled:bg-slate-50";
const labelClass = "block text-sm font-medium text-slate-700";

type Props = {
    initialValues: DailyChecklistInput;
    onSubmit: (data: DailyChecklistInput) => Promise<void>;
    onCancel: () => void;
    isSubmitting: boolean;
    error: string | null;
    isEditing: boolean;
};

export default function ChecklistForm({
    initialValues, onSubmit, onCancel, isSubmitting, error, isEditing,
}: Props) {
    const { register, control, handleSubmit, formState: { errors } } = useForm<DailyChecklistInput>({
        resolver: zodResolver(dailyChecklistInputSchema),
        defaultValues: initialValues,
    });

    return (
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <label className={labelClass}>
                Name
                <input className={`mt-1.5 ${controlClass}`} maxLength={150} autoComplete="off" placeholder="Employee’s full name" disabled={isSubmitting} {...register("employeeName")} />
                <FieldError message={errors.employeeName?.message} />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                    Date
                    <input type="date" className={`mt-1.5 ${controlClass}`} disabled={isSubmitting} {...register("date")} />
                    <FieldError message={errors.date?.message} />
                </label>
                <label className={labelClass}>
                    Status
                    <select className={`mt-1.5 ${controlClass}`} disabled={isSubmitting} {...register("status")}>
                        {CHECKLIST_STATUSES.map((status) => <option key={status} value={status}>{CHECKLIST_STATUS_LABELS[status]}</option>)}
                    </select>
                    <FieldError message={errors.status?.message} />
                </label>
            </div>
            <label className={labelClass}>
                Task name / description
                <input className={`mt-1.5 ${controlClass}`} maxLength={250} placeholder="e.g. Project SSP – System Architecture" disabled={isSubmitting} {...register("taskName")} />
                <FieldError message={errors.taskName?.message} />
            </label>
            <fieldset>
                <legend className={labelClass}>Checklist answer</legend>
                <Controller
                    name="answer"
                    control={control}
                    render={({ field }) => (
                        <div className="mt-2 flex flex-wrap gap-3">
                            {([{ label: "Not answered", value: null }, { label: "Yes", value: true }, { label: "No", value: false }] as const).map((option) => (
                                <label key={option.label} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700">
                                    <input type="radio" name={field.name} checked={field.value === option.value} onChange={() => field.onChange(option.value)} disabled={isSubmitting} className="accent-sky-600" />
                                    {option.label}
                                </label>
                            ))}
                        </div>
                    )}
                />
                <FieldError message={errors.answer?.message} />
            </fieldset>
            <label className={labelClass}>
                Remarks / concerns
                <textarea className={`mt-1.5 min-h-24 resize-y ${controlClass}`} maxLength={2000} placeholder="Describe the specific activity or concern" disabled={isSubmitting} {...register("remarks")} />
                <FieldError message={errors.remarks?.message} />
            </label>
            <label className={labelClass}>
                Notes
                <textarea className={`mt-1.5 min-h-20 resize-y ${controlClass}`} maxLength={2000} placeholder="Optional additional notes" disabled={isSubmitting} {...register("notes")} />
                <FieldError message={errors.notes?.message} />
            </label>
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <Button type="button" variant="outline" size="lg" onClick={onCancel} disabled={isSubmitting}>Cancel</Button>
                <Button type="submit" size="lg" disabled={isSubmitting} className="bg-sky-700 text-white hover:bg-sky-800">
                    {isSubmitting ? "Saving…" : isEditing ? "Save changes" : "Add entry"}
                </Button>
            </div>
        </form>
    );
}
