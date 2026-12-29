"use client";

import { useEffect, useRef } from "react";
import { Controller, FormProvider, useFieldArray, useForm, useFormContext } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardCheck, Plus, X, UserRound, Check, ListPlus, Trash2 } from "lucide-react";
import { CHECKLIST_STATUSES, CHECKLIST_STATUS_LABELS, checklistBatchSchema, type ChecklistBatch } from "@repo/shared";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/FieldError";

import styles from "./ChecklistForm.module.css";

const controlClass = styles.control;
const labelClass = styles.label;
const newRemark = () => ({ remarks: "", answer: null, status: "PENDING" as const, notes: "" });
const newTask = () => ({ taskName: "", rows: [newRemark()] });

function TaskFields({ index, onRemove }: { index: number; onRemove?: () => void }) {
    const { register, control, formState: { errors } } = useFormContext<ChecklistBatch>();
    const path = `tasks.${index}` as const;
    const rows = useFieldArray({ control, name: `${path}.rows` });
    const taskErrors = errors.tasks?.[index];

    return (
        <fieldset className={styles.task} aria-label={`Task ${index + 1}`}>
            <div className={styles.taskHead}>
                <div className={styles.taskBar}>
                    <label htmlFor={path} className={labelClass}>
                        <span className={styles.number}>{index + 1}</span> Task name / description
                    </label>
                    {onRemove && <button type="button" onClick={onRemove} className={styles.remove}>
                        <Trash2 size={15} /> Remove task
                    </button>}
                </div>
                <textarea id={path} rows={1} className={controlClass} maxLength={250} placeholder="Enter a task name or description"
                        {...register(`${path}.taskName`)} />
                <FieldError message={taskErrors?.taskName?.message} />
            </div>
            {rows.fields.map((field, rowIndex) => {
                const prefix = `${path}.rows.${rowIndex}` as const;
                const errors = taskErrors?.rows?.[rowIndex];
                return (
                    <div key={field.id} className={styles.remark}>
                        <label className={labelClass}>
                            Remarks / concerns
                            <textarea rows={2} className={controlClass} placeholder="Describe the activity or concern" maxLength={2000} {...register(`${prefix}.remarks`)} />
                            <FieldError message={errors?.remarks?.message} />
                        </label>
                        <fieldset className={styles.answer}>
                            <legend className={labelClass}>Answer</legend>
                            <Controller name={`${prefix}.answer`} control={control} render={({ field: answer }) => (
                                <div className={styles.options}>
                                    {([{ value: true, label: "Yes" }, { value: false, label: "No" }, { value: null, label: "Unset" }] as const).map(option => (
                                        <label key={option.label}>
                                            <input type="radio" name={answer.name} checked={answer.value === option.value}
                                                value={String(option.value)} onBlur={answer.onBlur} onChange={() => answer.onChange(option.value)} />
                                            <span>{option.label}</span>
                                        </label>
                                    ))}
                                </div>
                            )} />
                        </fieldset>
                        <label className={labelClass}>
                            Status
                            <select className={controlClass} {...register(`${prefix}.status`)}>
                                {CHECKLIST_STATUSES.map(status => <option key={status} value={status}>{CHECKLIST_STATUS_LABELS[status]}</option>)}
                            </select>
                        </label>
                        <label className={labelClass}>
                            Notes
                            <textarea rows={2} className={controlClass} placeholder="Optional notes" maxLength={2000} {...register(`${prefix}.notes`)} />
                            <FieldError message={errors?.notes?.message} />
                        </label>
                        {rows.fields.length > 1 &&
                            <Button type="button" variant="ghost" size="icon" className={styles.removeRow}
                                aria-label={`Remove remark ${rowIndex + 1}`} title="Remove remark" onClick={() => rows.remove(rowIndex)}><X /></Button>}
                    </div>
                );
            })}
            <Button type="button" variant="ghost" className={styles.addRemark}
                onClick={() => rows.append(newRemark(), { focusName: `${path}.rows.${rows.fields.length}.remarks` })}>
                <Plus /> Add remark
            </Button>
        </fieldset>
    );
}

type Props = {
    initialValues?: ChecklistBatch;
    date: string;
    defaultName: string;
    onSubmit: (data: ChecklistBatch) => Promise<void>;
    onCancel: () => void;
    isSubmitting: boolean;
    error: string | null;
};

export default function ChecklistForm({ initialValues, date, defaultName, onSubmit, onCancel, isSubmitting, error }: Props) {
    const dialog = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const element = dialog.current;
        if (!element) return;
        const previous = document.body.style.overflow;
        element.showModal();
        document.body.style.overflow = "hidden";
        return () => {
            element.close();
            document.body.style.overflow = previous;
        };
    }, []);

    const form = useForm<ChecklistBatch>({
        resolver: zodResolver(checklistBatchSchema),
        defaultValues: initialValues ?? { employeeName: defaultName, date, tasks: [newTask()] },
    });
    const { register, control, handleSubmit, formState: { errors } } = form;
    const tasks = useFieldArray({ control, name: "tasks" });
    return (
        <dialog ref={dialog} className={styles.dialog} aria-labelledby="entry-title"
            onCancel={event => { event.preventDefault(); if (!isSubmitting) onCancel(); }}>
            <header className={styles.header}>
                <span className={styles.icon}><ClipboardCheck size={23} /></span>
                <h2 id="entry-title">{initialValues ? "Edit checklist entry" : "Add checklist entry"}</h2>
                <button type="button" disabled={isSubmitting} onClick={onCancel} aria-label="Close modal"><X size={21} /></button>
            </header>
            <FormProvider {...form}>
              <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
                <div className={styles.scroll}>
                  <fieldset disabled={isSubmitting} className={styles.body}>
                    <div className={styles.details}>
                        <label className={labelClass}>
                            Employee name
                            <span className={styles.employee}>
                                <UserRound size={17} />
                                <input className={controlClass} maxLength={150} autoComplete="off" placeholder="Employee’s full name" {...register("employeeName")} />
                            </span>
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
                            onRemove={tasks.fields.length > 1 ? () => tasks.remove(index) : undefined} />
                    ))}
                  </fieldset>
                </div>
                <fieldset disabled={isSubmitting} className={styles.footer}>
                        {error && <p role="alert" className="w-full text-sm text-red-700">{error}</p>}
                        <Button type="button" variant="outline" className={styles.addTask}
                            onClick={() => tasks.append(newTask(), { focusName: `tasks.${tasks.fields.length}.taskName` })}>
                            <ListPlus /> Add task
                        </Button>
                        <Button type="button" variant="ghost" className={styles.cancel} onClick={onCancel}>Cancel</Button>
                        <Button type="submit" className={styles.save}>
                            <Check />
                            {isSubmitting ? "Saving…" : initialValues ? "Save changes" : "Add entry"}
                        </Button>
                </fieldset>
              </form>
            </FormProvider>
        </dialog>
    );
}
