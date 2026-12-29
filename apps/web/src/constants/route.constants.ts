export const ROUTES = {
    LOGIN: "/login",
    DAILY_CHECKLIST: "/daily-checklist",
    DASHBOARD: "/dashboard",
    UNAUTHORIZED: "/unauthorized",

    ADMIN: {
        DASHBOARD: "/admin/dashboard",
        ACCESS_CONTROL: "/admin/access-control",
    },

    USER:{
        DASHBOARD: "/user/dashboard",
    }
} as const;