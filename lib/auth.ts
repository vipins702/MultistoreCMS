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

                console.log(`🔑 Login attempt for: ${credentials.email}`);

                try {
                    // 1. Try Database Login
                    const user = await prisma.user.findFirst({
                        where: {
                            email: credentials.email
                        },
                        include: {
                            tenant: true
                        }
                    });

                    if (user) {
                        console.log(`👤 User found in DB: ${user.email}`);
                        const passwordMatch = await bcrypt.compare(credentials.password, user.password);
                        if (passwordMatch) {
                            console.log("✅ Password matches database hash");
                            if (user.status !== 'active') throw new Error("Account is inactive");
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
                        } else {
                            console.warn("❌ Password mismatch for database user");
                        }
                    } else {
                        console.log("ℹ️ User not found in database");
                    }
                } catch (error: any) {
                    console.error("🚨 Database login error:", error.message || error);
                    // P1001/P1012/etc are connection/env issues
                }

                // 2. Failsafe: Mock Admin for Vercel/Demo (Sync with seeded seed_data.sql)
                const isSystemAdmin = (credentials.email === "admin@example.com" && credentials.password === "password123");
                const isVipin = (credentials.email === "vipins702@gmail.com" && credentials.password === "Lumina@2024");

                if (isSystemAdmin || isVipin) {
                    console.log("🛡️ Falling back to HARDCODED failsafe credentials");
                    return {
                        id: isVipin ? "vipins-uuid" : "mock-admin-id",
                        email: credentials.email,
                        name: isVipin ? "Vipin (System)" : "System Admin",
                        role: "SUPER_ADMIN",
                        tenantId: "d1787c8a-785b-4e8c-9c7a-b4c17ec9c645", // Matches seed_data.sql!
                        tenant: {
                            id: "d1787c8a-785b-4e8c-9c7a-b4c17ec9c645",
                            name: "Anna Beauty Parlour",
                            slug: "anna-beauty"
                        }
                    } as any;
                }

                console.error("🚫 Login failed: Invalid credentials and failsafe check failed");
                throw new Error("Invalid email or password");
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
