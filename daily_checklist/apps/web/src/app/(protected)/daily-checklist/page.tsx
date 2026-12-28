import RoleGuard from "@/components/guards/RoleGuard";
import DailyChecklistView from "@/modules/daily-checklist/views/DailyChecklistView";

export default function DailyChecklistPage() {
    return (
        <RoleGuard roles={["USER", "ADMIN"]}>
            <DailyChecklistView />
        </RoleGuard>
    );
}
