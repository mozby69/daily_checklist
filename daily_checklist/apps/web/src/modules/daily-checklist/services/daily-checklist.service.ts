import api from "@/lib/api/api-client";
import type { ApiResponse, ChecklistBatch, ChecklistSettings, DailyChecklist, DailyChecklistInput, DailyChecklistQuery, DailyChecklistReport } from "@repo/shared";

const endpoint = "/daily-checklist";

export async function getChecklists(params: DailyChecklistQuery) {
    const response = await api.get<ApiResponse<DailyChecklist[]>>(endpoint, { params });
    return response.data;
}

export async function getChecklistReport(id: number) {
    const response = await api.get<ApiResponse<DailyChecklistReport>>(`${endpoint}/${id}/report`);
    return response.data;
}

export async function createChecklist(data: DailyChecklistInput) {
    const response = await api.post<ApiResponse<DailyChecklist>>(endpoint, data);
    return response.data;
}

export async function updateChecklist(id: number, data: DailyChecklistInput) {
    const response = await api.put<ApiResponse<DailyChecklist>>(`${endpoint}/${id}`, data);
    return response.data;
}

export async function deleteChecklist(id: number) {
    const response = await api.delete<ApiResponse<null>>(`${endpoint}/${id}`);
    return response.data;
}

export async function getSettings() {
    const response = await api.get<ApiResponse<ChecklistSettings>>(`${endpoint}/settings`);
    return response.data.data;
}

export async function saveSettings(data: ChecklistSettings) {
    const response = await api.put<ApiResponse<ChecklistSettings>>(`${endpoint}/settings`, data);
    return response.data.data;
}

export async function saveChecklistBatch(data: ChecklistBatch) {
    const response = await api.post<ApiResponse<{ created: number; updated: number }>>(`${endpoint}/batch`, data);
    return response.data;
}
