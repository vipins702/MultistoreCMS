import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const { email, code } = await request.json();

        // ============================================
        // OPTION 1: DEMO MODE (Current - No email service needed)
        // ============================================
        console.log(`Verification code for ${email}: ${code}`);

        return NextResponse.json({
            success: true,
            message: "Verification code generated (demo mode)",
            code, // In demo mode, return the code
        });

        // ============================================
        // OPTION 2: RESEND (Recommended for production)
        // ============================================
        // Uncomment this when you have Resend API key
        /*
        const RESEND_API_KEY = process.env.RESEND_API_KEY;
        
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: "StoreFleet <onboarding@yourstore.com>",
            to: email,
            subject: "Verify Your Email - StoreFleet",
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h1 style="color: #9333EA;">Welcome to StoreFleet! 🚀</h1>
                <p>Your verification code is:</p>
                <div style="background: #F3F4F6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
                  ${code}
                </div>
                <p>This code will expire in 10 minutes.</p>
                <p>If you didn't request this code, please ignore this email.</p>
                <hr style="margin: 30px 0; border: none; border-top: 1px solid #E5E7EB;">
                <p style="color: #6B7280; font-size: 12px;">
                  © 2026 StoreFleet. All rights reserved.
                </p>
              </div>
            `,
          }),
        });
    
        const data = await response.json();
    
        if (response.ok) {
          return NextResponse.json({
            success: true,
            message: "Verification code sent to your email",
          });
        } else {
          throw new Error(data.message || "Failed to send email");
        }
        */

        // ============================================
        // OPTION 3: SENDGRID (Alternative)
        // ============================================
        /*
        const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
        
        const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SENDGRID_API_KEY}`,
          },
          body: JSON.stringify({
            personalizations: [{ to: [{ email }] }],
            from: { email: "noreply@yourstore.com", name: "StoreFleet" },
            subject: "Verify Your Email - StoreFleet",
            content: [
              {
                type: "text/html",
                value: `<h1>Your verification code is: ${code}</h1>`,
              },
            ],
          }),
        });
    
        if (response.ok) {
          return NextResponse.json({
            success: true,
            message: "Verification code sent to your email",
          });
        }
        */

    } catch (error) {
        console.error("Error sending verification email:", error);
        return NextResponse.json(
            { error: "Failed to send verification email" },
            { status: 500 }
        );
    }
}
