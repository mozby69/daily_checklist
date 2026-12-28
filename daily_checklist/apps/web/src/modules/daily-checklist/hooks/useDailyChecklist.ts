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
