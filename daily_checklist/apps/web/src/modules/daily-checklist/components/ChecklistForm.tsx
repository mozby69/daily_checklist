"use client";

import { Controller, FormProvider, useFieldArray, useForm, useFormContext } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { CHECKLIST_STATUSES, CHECKLIST_STATUS_LABELS, checklistBatchSchema, type ChecklistBatch } from "@repo/shared";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/FieldError";

const controlClass = "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100";
const labelClass = "block text-sm font-medium text-slate-700";
const newRemark = () => ({ remarks: "", answer: null, status: "PENDING" as const, notes: "" });
const newTask = () => ({ taskName: "", rows: [newRemark()] });

function TaskFields({ index, onRemove }: { index: number; onRemove?: () => void }) {
    const { register, control, formState: { errors } } = useFormContext<ChecklistBatch>();
    const path = `tasks.${index}` as const;
    const rows = useFieldArray({ control, name: `${path}.rows` });
    const taskErrors = errors.tasks?.[index];

    return (
        <fieldset className="min-w-0 overflow-hidden rounded-xl border border-slate-200" aria-label={`Task ${index + 1}`}>
            <div className="flex items-center gap-3 bg-slate-50 px-4 py-3">
                <label className={`${labelClass} flex-1`}>
                    Task name / description
                    <textarea rows={2} className={controlClass} maxLength={250} placeholder="Enter a task name or description"
                        {...register(`${path}.taskName`)} />
                    <FieldError message={taskErrors?.taskName?.message} />
                </label>
                {onRemove && <Button type="button" variant="ghost" size="sm" onClick={onRemove} className="text-red-700">
                    <X /> Remove task
                </Button>}
            </div>
            {rows.fields.map((field, rowIndex) => {
                const prefix = `${path}.rows.${rowIndex}` as const;
                const errors = taskErrors?.rows?.[rowIndex];
                return (
                    <div key={field.id} className="grid gap-3 border-t border-slate-200 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_9rem_10rem_minmax(0,1.4fr)_2rem]">
                        <label className={labelClass}>
                            Remarks / concerns
                            <textarea rows={2} className={controlClass} maxLength={2000} {...register(`${prefix}.remarks`)} />
                            <FieldError message={errors?.remarks?.message} />
                        </label>
                        <label className={labelClass}>
                            Answer
                            <Controller name={`${prefix}.answer`} control={control} render={({ field: answer }) => (
                                <select {...answer} className={controlClass} value={answer.value === null ? "" : String(answer.value)}
                                    onChange={event => answer.onChange(event.target.value === "" ? null : event.target.value === "true")}>
                                    <option value="">Not answered</option>
                                    <option value="true">Yes</option>
                                    <option value="false">No</option>
                                </select>
                            )} />
                        </label>
                        <label className={labelClass}>
                            Status
                            <select className={controlClass} {...register(`${prefix}.status`)}>
                                {CHECKLIST_STATUSES.map(status => <option key={status} value={status}>{CHECKLIST_STATUS_LABELS[status]}</option>)}
                            </select>
                        </label>
                        <label className={labelClass}>
                            Notes
                            <textarea rows={2} className={controlClass} maxLength={2000} {...register(`${prefix}.notes`)} />
                            <FieldError message={errors?.notes?.message} />
                        </label>
                        {!field.original && rows.fields.length > 1 &&
                            <Button type="button" variant="ghost" size="icon" className="text-red-700 lg:mt-7"
                                aria-label={`Remove remark ${rowIndex + 1}`} title="Remove remark" onClick={() => rows.remove(rowIndex)}><X /></Button>}
                    </div>
                );
            })}
            <Button type="button" variant="ghost" className="mb-3 ml-2 text-sky-700"
                onClick={() => rows.append(newRemark(), { focusName: `${path}.rows.${rows.fields.length}.remarks` })}>
                <Plus /> Add remark
            </Button>
        </fieldset>
    );
}

type Props = {
    initialValues?: ChecklistBatch;
    date: string;
    onSubmit: (data: ChecklistBatch) => Promise<void>;
    onCancel: () => void;
    isSubmitting: boolean;
    error: string | null;
};

export default function ChecklistForm({ initialValues, date, onSubmit, onCancel, isSubmitting, error }: Props) {
    const form = useForm<ChecklistBatch>({
        resolver: zodResolver(checklistBatchSchema),
        defaultValues: initialValues ?? { employeeName: "", date, tasks: [newTask()] },
    });
    const { register, control, handleSubmit, formState: { errors } } = form;
    const tasks = useFieldArray({ control, name: "tasks" });
    return (
        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit)}>
                <fieldset disabled={isSubmitting} className="min-w-0 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className={labelClass}>
                            Name
                            <input className={controlClass} maxLength={150} autoComplete="off" placeholder="Employee’s full name" {...register("employeeName")} />
                            <FieldError message={errors.employeeName?.message} />
                        </label>
                        <label className={labelClass}>
                            Date
                            <input type="date" className={controlClass} {...register("date")} />
                            <FieldError message={errors.date?.message} />
                        </label>
                    </div>
                    {tasks.fields.map((task, index) => (
                        <TaskFields key={task.id} index={index}
                            onRemove={tasks.fields.length > 1 && !(initialValues && index === 0) ? () => tasks.remove(index) : undefined} />
                    ))}
                    <div className="sticky -bottom-6 -mx-1 flex flex-wrap items-center gap-3 border-t border-slate-200 bg-white px-1 py-4">
                        {error && <p role="alert" className="w-full text-sm text-red-700">{error}</p>}
                        <Button type="button" variant="outline" className="mr-auto text-sky-700"
                            onClick={() => tasks.append(newTask(), { focusName: `tasks.${tasks.fields.length}.taskName` })}>
                            <Plus /> Add task
                        </Button>
                        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                        <Button type="submit" className="bg-sky-700 text-white hover:bg-sky-800">
                            {isSubmitting ? "Saving…" : initialValues ? "Save changes" : "Add entry"}
                        </Button>
                    </div>
                </fieldset>
            </form>
        </FormProvider>
    );
}
