import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Missing credentials");
                }

                // Find user by email (check all tenants)
                const user = await prisma.user.findFirst({
                    where: {
                        email: credentials.email
                    },
                    include: {
                        tenant: true
                    }
                });

                if (!user) {
                    throw new Error("Invalid email or password");
                }

                // Verify password
                const passwordMatch = await bcrypt.compare(credentials.password, user.password);

                if (!passwordMatch) {
                    throw new Error("Invalid email or password");
                }

                // Check if user is active
                if (user.status !== 'active') {
                    throw new Error("Account is inactive");
                }

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    tenantId: user.tenantId,
                    tenant: {
                        id: user.tenant.id,
                        name: user.tenant.name,
                        slug: user.tenant.slug
                    }
                } as any;
            }
        })
    ],

    pages: {
        signIn: "/login",
        error: "/login",
    },

    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },

    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = (user as any).id;
                token.role = (user as any).role;
                token.tenantId = (user as any).tenantId;
                token.tenant = (user as any).tenant;
            }
            return token;
        },

        async session({ session, token }) {
            if (session.user) {
                (session.user as any).id = token.id as string;
                (session.user as any).role = token.role as string;
                (session.user as any).tenantId = token.tenantId as string;
                (session.user as any).tenant = token.tenant as any;
            }
            return session;
        }
    },

    secret: process.env.NEXTAUTH_SECRET || "your-secret-key-change-in-production",

    debug: process.env.NODE_ENV === "development",
};
