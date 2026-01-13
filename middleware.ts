import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req) {
        const token = req.nextauth.token;
        const path = req.nextUrl.pathname;

        // Allow access to super admin panel only for SUPER_ADMIN
        if (path.startsWith("/superadmin")) {
            if (token?.role !== "SUPER_ADMIN") {
                return NextResponse.redirect(new URL("/admin", req.url));
            }
        }

        // For regular admin routes, allow SUPER_ADMIN and TENANT_ADMIN
        if (path.startsWith("/admin")) {
            if (token?.role !== "SUPER_ADMIN" && token?.role !== "TENANT_ADMIN") {
                return NextResponse.redirect(new URL("/login", req.url));
            }
        }

        return NextResponse.next();
    },
    {
        callbacks: {
            authorized: ({ token }) => !!token,
        },
        pages: {
            signIn: "/login",
        },
    }
);

export const config = {
    matcher: ["/admin/:path*", "/superadmin/:path*"],
};
