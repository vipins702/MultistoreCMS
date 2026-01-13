import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            role: string;
            tenantId: string;
            tenant: {
                id: string;
                name: string;
                slug: string;
            };
        } & DefaultSession["user"];
    }

    interface User {
        id: string;
        email: string;
        name?: string | null;
        role: string;
        tenantId: string;
        tenant: {
            id: string;
            name: string;
            slug: string;
        };
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        role: string;
        tenantId: string;
        tenant: {
            id: string;
            name: string;
            slug: string;
        };
    }
}
