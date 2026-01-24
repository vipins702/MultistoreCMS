import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { Resend } from "resend";

// Initialize Resend for magic link emails
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

/**
 * Customer Authentication Configuration
 * Used for storefront customer login (separate from CMS admin)
 */
export function getCustomerAuthOptions(tenantSlug: string): NextAuthOptions {
    return {
        providers: [
            // Google OAuth Provider for Customers
            GoogleProvider({
                clientId: process.env.GOOGLE_CLIENT_ID || '',
                clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
                allowDangerousEmailAccountLinking: true,
            }),

            // Email/Password for Customers
            CredentialsProvider({
                name: "credentials",
                credentials: {
                    email: { label: "Email", type: "email" },
                    password: { label: "Password", type: "password" },
                    tenantSlug: { label: "Tenant", type: "text" }
                },
                async authorize(credentials) {
                    if (!credentials?.email || !credentials?.password) {
                        throw new Error("Missing credentials");
                    }

                    const slug = credentials.tenantSlug || tenantSlug;

                    // Find tenant
                    const tenant = await prisma.tenant.findUnique({
                        where: { slug }
                    });

                    if (!tenant) {
                        throw new Error("Store not found");
                    }

                    // Find customer by email within this tenant
                    const customer = await prisma.customer.findUnique({
                        where: {
                            tenantId_email: {
                                tenantId: tenant.id,
                                email: credentials.email
                            }
                        }
                    });

                    if (!customer || !customer.password) {
                        throw new Error("Invalid email or password");
                    }

                    const passwordMatch = await bcrypt.compare(credentials.password, customer.password);
                    if (!passwordMatch) {
                        throw new Error("Invalid email or password");
                    }

                    if (customer.status !== 'active') {
                        throw new Error("Account is inactive");
                    }

                    return {
                        id: customer.id,
                        email: customer.email,
                        name: customer.name,
                        image: customer.image,
                        tenantId: tenant.id,
                        tenantSlug: tenant.slug,
                        type: 'customer'
                    } as any;
                }
            })
        ],

        pages: {
            signIn: `/store/${tenantSlug}/login`,
            error: `/store/${tenantSlug}/login`,
        },

        session: {
            strategy: "jwt",
            maxAge: 30 * 24 * 60 * 60, // 30 days
        },

        callbacks: {
            async signIn({ user, account, profile }) {
                // For Google OAuth, create/update customer in database
                if (account?.provider === "google" && profile?.email) {
                    try {
                        const tenant = await prisma.tenant.findUnique({
                            where: { slug: tenantSlug }
                        });

                        if (!tenant) {
                            console.error(`Tenant ${tenantSlug} not found for OAuth sign-in`);
                            return false;
                        }

                        // Upsert customer
                        await prisma.customer.upsert({
                            where: {
                                tenantId_email: {
                                    tenantId: tenant.id,
                                    email: profile.email
                                }
                            },
                            update: {
                                name: profile.name || (user as any).name,
                                image: (profile as any).picture || user.image,
                                emailVerified: new Date()
                            },
                            create: {
                                tenantId: tenant.id,
                                email: profile.email,
                                name: profile.name || (user as any).name,
                                image: (profile as any).picture || user.image,
                                emailVerified: new Date(),
                                status: 'active'
                            }
                        });
                    } catch (error) {
                        console.error('Error creating/updating customer:', error);
                        return false;
                    }
                }
                return true;
            },

            async jwt({ token, user, account, profile }) {
                if (user) {
                    token.id = (user as any).id;
                    token.tenantId = (user as any).tenantId;
                    token.tenantSlug = (user as any).tenantSlug || tenantSlug;
                    token.type = 'customer';
                }

                // For OAuth users, fetch customer data
                if (account?.provider === "google" && token.email) {
                    const tenant = await prisma.tenant.findUnique({
                        where: { slug: tenantSlug }
                    });

                    if (tenant) {
                        const customer = await prisma.customer.findUnique({
                            where: {
                                tenantId_email: {
                                    tenantId: tenant.id,
                                    email: token.email as string
                                }
                            }
                        });

                        if (customer) {
                            token.id = customer.id;
                            token.tenantId = tenant.id;
                            token.tenantSlug = tenant.slug;
                        }
                    }
                }

                return token;
            },

            async session({ session, token }) {
                if (session.user) {
                    (session.user as any).id = token.id as string;
                    (session.user as any).tenantId = token.tenantId as string;
                    (session.user as any).tenantSlug = token.tenantSlug as string;
                    (session.user as any).type = 'customer';
                }
                return session;
            }
        },

        secret: process.env.NEXTAUTH_SECRET || "your-secret-key-change-in-production",

        debug: process.env.NODE_ENV === "development",
    };
}

/**
 * Send magic link to customer email
 */
export async function sendCustomerMagicLink(
    email: string,
    tenantSlug: string,
    callbackUrl: string
): Promise<{ success: boolean; error?: string }> {
    if (!resend) {
        return { success: false, error: 'Email service not configured' };
    }

    try {
        const tenant = await prisma.tenant.findUnique({
            where: { slug: tenantSlug }
        });

        if (!tenant) {
            return { success: false, error: 'Store not found' };
        }

        // Generate a secure token
        const crypto = await import('crypto');
        const token = crypto.randomBytes(32).toString('hex');
        const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

        // Store the verification token
        await prisma.customerVerificationToken.create({
            data: {
                identifier: email,
                token,
                expires,
                tenantId: tenant.id
            }
        });

        // Build magic link URL
        const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
        const magicLinkUrl = `${baseUrl}/api/auth/customer/verify?token=${token}&email=${encodeURIComponent(email)}&tenant=${tenantSlug}&callbackUrl=${encodeURIComponent(callbackUrl)}`;

        // Send email
        await resend.emails.send({
            from: process.env.EMAIL_FROM || `${tenant.name} <noreply@yourdomain.com>`,
            to: email,
            subject: `Sign in to ${tenant.name}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
                    <h1 style="color: #1a1a2e; margin-bottom: 30px;">Sign in to ${tenant.name}</h1>
                    <p style="color: #666; font-size: 16px; line-height: 1.6;">
                        Click the button below to sign in to your account. This link will expire in 24 hours.
                    </p>
                    <a href="${magicLinkUrl}" style="display: inline-block; background: ${tenant.primaryColor}; color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0;">
                        Sign In
                    </a>
                    <p style="color: #999; font-size: 14px; margin-top: 30px;">
                        If you didn't request this email, you can safely ignore it.
                    </p>
                </div>
            `,
        });

        return { success: true };
    } catch (error: any) {
        console.error('Failed to send magic link:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Verify customer magic link token
 */
export async function verifyCustomerMagicLink(
    email: string,
    token: string,
    tenantSlug: string
): Promise<{ success: boolean; customerId?: string; error?: string }> {
    try {
        const tenant = await prisma.tenant.findUnique({
            where: { slug: tenantSlug }
        });

        if (!tenant) {
            return { success: false, error: 'Store not found' };
        }

        // Find and validate token
        const verificationToken = await prisma.customerVerificationToken.findUnique({
            where: {
                identifier_token: {
                    identifier: email,
                    token
                }
            }
        });

        if (!verificationToken) {
            return { success: false, error: 'Invalid or expired link' };
        }

        if (verificationToken.expires < new Date()) {
            // Delete expired token
            await prisma.customerVerificationToken.delete({
                where: { identifier_token: { identifier: email, token } }
            });
            return { success: false, error: 'Link has expired' };
        }

        if (verificationToken.tenantId !== tenant.id) {
            return { success: false, error: 'Invalid store' };
        }

        // Delete used token
        await prisma.customerVerificationToken.delete({
            where: { identifier_token: { identifier: email, token } }
        });

        // Create or update customer
        const customer = await prisma.customer.upsert({
            where: {
                tenantId_email: {
                    tenantId: tenant.id,
                    email
                }
            },
            update: {
                emailVerified: new Date()
            },
            create: {
                tenantId: tenant.id,
                email,
                emailVerified: new Date(),
                status: 'active'
            }
        });

        return { success: true, customerId: customer.id };
    } catch (error: any) {
        console.error('Failed to verify magic link:', error);
        return { success: false, error: error.message };
    }
}
