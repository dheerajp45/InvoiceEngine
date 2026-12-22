import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
// import { PrismaClient } from "@/generated/prisma/client";
import { prisma } from "./prisma"
import { resend } from "./resend";


export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    database: prismaAdapter(prisma, {
        provider: "postgresql", 
    }),
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      sendVerificationEmail: async ({ user, url }) => {
        void resend.emails.send({
          from: process.env.EMAIL_FROM!,
          to: user.email,
          subject: "Verify your email — Invoice Engine",
          html: `
            <p>Hi ${user.name ?? "there"},</p>
            <p>Click the link below to verify your email address:</p>
            <p><a href="${url}">Verify my email</a></p>
            <p>If you didn't create an account, you can ignore this email.</p>
            <p>Thanks,<br/>Invoice Engine</p>
          `,
        });
      },
    },
    emailAndPassword:{
        enabled:true,
        autoSignIn:false,
        requireEmailVerification: true, 
        sendResetPassword: async ({ user, url }) => {
          await resend.emails.send({
            from: process.env.EMAIL_FROM!,
            to: user.email,
            subject: "Reset your password — Invoice Engine",
            html: `
              <p>Hi ${user.name ?? "there"},</p>
              <p>Click the link below to reset your password:</p>
              <p><a href="${url}">Reset my password</a></p>
              <p>If you didn't request this, you can ignore this email.</p>
              <p>Thanks,<br/>Invoice Engine</p>
            `,
          });
        }
    },
    socialProviders: {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        },
      },
      account: {
        accountLinking: {
          enabled: true,
          trustedProviders: ["google"],
          disableImplicitLinking: false,
          requireLocalEmailVerified: true 
        },
      },
    // In-memory, per server instance: limits reset on restart/redeploy and are
    // not shared between serverless instances. Acceptable for this version.
    // Password-reset responses stay generic, so a 429 never reveals whether
    // an account exists.
    rateLimit: {
      enabled: true,
      storage: "memory",
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/sign-up/email": { window: 60, max: 5 },
        "/request-password-reset": { window: 15 * 60, max: 3 },
        "/reset-password": { window: 15 * 60, max: 5 },
        "/send-verification-email": { window: 5 * 60, max: 3 },
      },
    },
    secret:process.env.BETTER_AUTH_SECRET
});