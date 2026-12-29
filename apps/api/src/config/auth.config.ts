
// const isProduction = process.env.NODE_ENV === "production";

// export const authConfig = {
//     accessTokenCookie: "access_token",
//     refreshTokenCookie: "refresh_token",

//     accessTokenCookieMaxAge:
//         7 * 24 * 60 * 60 * 1000, // 7 days

//     refreshTokenCookieMaxAge:
//         30 * 24 * 60 * 60 * 1000, // 30 days

//     cookieOptions: {
//         httpOnly: true,
//         secure: isProduction,
//         sameSite: "lax" as const,
//         path: "/",
//     },
// } as const;





const isProduction = process.env.NODE_ENV === "production";

const cookieSecure =
    process.env.COOKIE_SECURE === "false"
        ? false
        : process.env.COOKIE_SECURE === "true"
            ? true
            : isProduction;

export const authConfig = {
    // ==========================================
    // COOKIE NAMES
    // ==========================================

    accessTokenCookie: "access_token",
    refreshTokenCookie: "refresh_token",

    // ==========================================
    // COOKIE EXPIRATION
    // ==========================================

    accessTokenCookieMaxAge:
        7 * 24 * 60 * 60 * 1000, // 7 days

    refreshTokenCookieMaxAge:
        30 * 24 * 60 * 60 * 1000, // 30 days

    // ==========================================
    // COOKIE OPTIONS
    // ==========================================

    cookieOptions: {
        httpOnly: true,
        secure: cookieSecure,
        sameSite: "lax" as const,
        path: "/",
    },
} as const;