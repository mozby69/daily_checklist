import { redirect } from "next/navigation";
import { ROUTES } from "@/constants/route.constants";

export default function UserDashboardPage() {
    redirect(ROUTES.DAILY_CHECKLIST);
}
