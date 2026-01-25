import { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import EmailProvider from "next-auth/providers/email";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { Resend } from "resend";

// Initialize Resend for magic link emails
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// Custom Prisma adapter to handle tenantId
const customPrismaAdapter = {
    ...PrismaAdapter(prisma),
    // Override createUser to add default tenantId for OAuth users
    createUser: async (data: any) => {
        // For OAuth users, we need to assign them to a tenant
        // Default: create or find a "default" tenant, or use first available
        let tenantId = data.tenantId;

        if (!tenantId) {
            // Check if user exists with this email in any tenant
            const existingUser = await prisma.user.findFirst({
                where: { email: data.email }
            });

            if (existingUser) {
                tenantId = existingUser.tenantId;
            } else {
                // Get first available tenant or create default
                const defaultTenant = await prisma.tenant.findFirst({
                    orderBy: { createdAt: 'asc' }
                });
                tenantId = defaultTenant?.id || '';
            }
        }

        return prisma.user.create({
            data: {
                email: data.email,
                name: data.name,
                image: data.image,
                emailVerified: data.emailVerified,
                tenantId: tenantId,
                role: 'TENANT_ADMIN' // Default role for new OAuth users
            }
        });
    }
};

export const authOptions: NextAuthOptions = {
    adapter: customPrismaAdapter as any,

    providers: [
        // Google OAuth Provider
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || '',
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
            allowDangerousEmailAccountLinking: true, // Allow linking existing accounts
        }),

        // Email Magic Link Provider
        EmailProvider({
            server: {
                host: 'smtp.resend.com',
                port: 465,
                auth: {
                    user: 'resend',
                    pass: process.env.RESEND_API_KEY || '',
                },
            },
            from: process.env.EMAIL_FROM || 'noreply@yourdomain.com',
            // Custom sendVerificationRequest for Resend
            sendVerificationRequest: async ({ identifier: email, url }) => {
                if (!resend) {
                    console.error('RESEND_API_KEY not configured');
                    throw new Error('Email service not configured');
                }

                try {
                    await resend.emails.send({
                        from: process.env.EMAIL_FROM || 'CMS <noreply@yourdomain.com>',
                        to: email,
                        subject: 'Sign in to your CMS account',
                        html: `
                            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
                                <h1 style="color: #1a1a2e; margin-bottom: 30px;">Sign in to CMS</h1>
                                <p style="color: #666; font-size: 16px; line-height: 1.6;">
                                    Click the button below to sign in to your account. This link will expire in 24 hours.
                                </p>
                                <a href="${url}" style="display: inline-block; background: #6366f1; color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0;">
                                    Sign In
                                </a>
                                <p style="color: #999; font-size: 14px; margin-top: 30px;">
                                    If you didn't request this email, you can safely ignore it.
                                </p>
                            </div>
                        `,
                    });
                } catch (error) {
                    console.error('Failed to send magic link email:', error);
                    throw new Error('Failed to send verification email');
                }
            },
        }),

        // Credentials Provider (email/password - legacy support)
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
                    // Database Login
                    const user = await prisma.user.findFirst({
                        where: { email: credentials.email },
                        include: { tenant: true }
                    });

                    if (user && user.password) {
                        console.log(`👤 User found in DB: ${user.email}`);
                        const passwordMatch = await bcrypt.compare(credentials.password, user.password);
                        if (passwordMatch) {
                            console.log("✅ Password matches database hash");
                            if (user.status !== 'active') throw new Error("Account is inactive");
                            return {
                                id: user.id,
                                email: user.email,
                                name: user.name,
                                image: user.image || user.avatar,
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
                        console.log("ℹ️ User not found in database or no password set");
                    }
                } catch (error: any) {
                    console.error("🚨 Database login error:", error.message || error);
                }

                // Failsafe: Mock Admin for Vercel/Demo
                const isSystemAdmin = (credentials.email === "admin@example.com" && credentials.password === "password123");
                const isVipin = (
                    (credentials.email === "vipins702@gmail.com" || credentials.email === "vipinvats@gmail.com") &&
                    credentials.password === "Lumina@2024"
                );

                if (isSystemAdmin || isVipin) {
                    console.log("🛡️ Falling back to HARDCODED failsafe credentials");
                    return {
                        id: isVipin ? "vipins-uuid" : "mock-admin-id",
                        email: credentials.email,
                        name: isVipin ? "Vipin (System)" : "System Admin",
                        role: "SUPER_ADMIN",
                        tenantId: "d1787c8a-785b-4e8c-9c7a-b4c17ec9c645",
                        tenant: {
                            id: "d1787c8a-785b-4e8c-9c7a-b4c17ec9c645",
                            name: "Anna Beauty Parlour",
                            slug: "anna-beauty"
                        }
                    } as any;
                }

                console.error("🚫 Login failed: Invalid credentials");
                throw new Error("Invalid email or password");
            }
        })
    ],

    pages: {
        signIn: "/login",
        error: "/login",
        verifyRequest: "/login?verify=true", // Magic link sent page
    },

    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },

    callbacks: {
        async signIn({ user, account }) {
            // Allow OAuth sign in even if user doesn't exist yet
            if (account?.provider === "google" || account?.provider === "email") {
                return true;
            }
            return true;
        },

        async jwt({ token, user, account }) {
            if (user) {
                token.id = (user as any).id;
                token.role = (user as any).role || 'TENANT_ADMIN';
                token.tenantId = (user as any).tenantId;
                token.tenant = (user as any).tenant;
            }

            // For OAuth users, fetch tenant info on first login
            if (account && !token.tenant && token.email) {
                const dbUser = await prisma.user.findFirst({
                    where: { email: token.email as string },
                    include: { tenant: true }
                });
                if (dbUser) {
                    token.id = dbUser.id;
                    token.role = dbUser.role;
                    token.tenantId = dbUser.tenantId;
                    token.tenant = {
                        id: dbUser.tenant.id,
                        name: dbUser.tenant.name,
                        slug: dbUser.tenant.slug
                    };
                }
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
