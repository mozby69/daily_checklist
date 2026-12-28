"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { DailyChecklistInput, DailyChecklistQuery } from "@repo/shared";
import * as service from "../services/daily-checklist.service";

const checklistKey = ["daily-checklist"] as const;

export function useDailyChecklists(userId: number, isAdmin: boolean, filters: DailyChecklistQuery) {
    return useQuery({
        queryKey: [...checklistKey, userId, isAdmin, filters],
        queryFn: () => service.getChecklists(filters),
        enabled: userId > 0,
        refetchOnWindowFocus: true,
    });
}

export function useChecklistReport(userId: number, isAdmin: boolean, id: number) {
    return useQuery({
        queryKey: [...checklistKey, "report", userId, isAdmin, id],
        queryFn: () => service.getChecklistReport(id),
        staleTime: 0,
        enabled: userId > 0 && Number.isInteger(id) && id > 0 && id <= 2147483647,
        refetchOnWindowFocus: true,
    });
}

export function useCreateChecklist() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: service.createChecklist,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: checklistKey }),
    });
}

export function useUpdateChecklist() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: DailyChecklistInput }) => service.updateChecklist(id, data),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: checklistKey }),
    });
}

export function useDeleteChecklist() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: service.deleteChecklist,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: checklistKey }),
    });
}

export function useChecklistSettings(userId: number) {
    return useQuery({
        queryKey: [...checklistKey, "settings", userId],
        queryFn: service.getSettings,
        staleTime: 0,
        refetchOnWindowFocus: false,
    });
}

export function useSaveChecklistSettings(userId: number) {
    const client = useQueryClient();
    return useMutation({
        mutationFn: service.saveSettings,
        onSuccess: (settings) => {
            client.setQueryData([...checklistKey, "settings", userId], settings);
            return client.invalidateQueries({ queryKey: [...checklistKey, "report"] });
        },
    });
}

// Keep an edit session independent from background preview refreshes.
export function useTaskForEditing(userId: number, id: number | undefined) {
    return useQuery({
        queryKey: ["checklist-editor", userId, id],
        enabled: id !== undefined && userId > 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        queryFn: async () => {
            if (!id) throw new Error("Missing task ID");
            const report = (await service.getChecklistReport(id)).data;
            const selected = report?.entries.find(row => row.id === id && row.userId === userId);
            if (!report || !selected) throw new Error("Task not found");
            return {
                date: selected.date,
                employeeName: selected.employeeName,
                tasks: [{
                    taskName: selected.taskName,
                    rows: report.entries.filter(row => row.taskName === selected.taskName).map(row => ({
                        original: { id: row.id, updatedAt: row.updatedAt },
                        remarks: row.remarks, answer: row.answer, status: row.status, notes: row.notes,
                    })),
                }],
            };
        },
    });
}

export function useSaveChecklistBatch() {
    const client = useQueryClient();
    return useMutation({
        mutationFn: service.saveChecklistBatch,
        onSuccess: () => client.invalidateQueries({ queryKey: checklistKey }),
    });
}
