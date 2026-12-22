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
      // A quiet confirmation email on sign-up. Confirming is only required
      // before emailing an invoice to a client (see actions/email.ts).
      sendOnSignUp: true,
      sendOnSignIn: false,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url }) => {
        void resend.emails.send({
          from: process.env.EMAIL_FROM!,
          to: user.email,
          subject: "Confirm your email — Invoice Engine",
          html: `
            <p>Hi ${user.name ?? "there"},</p>
            <p>Please confirm your email address. You need this before you can email invoices to clients:</p>
            <p><a href="${url}">Confirm my email</a></p>
            <p>If you didn't create an account, you can ignore this email.</p>
            <p>Thanks,<br/>Invoice Engine</p>
          `,
        });
      },
    },
    emailAndPassword:{
        enabled:true,
        autoSignIn: true,
        requireEmailVerification: false,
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
    session: {
      // Deleting the account without a password, and disconnecting Google,
      // need a sign-in from the last 15 minutes.
      freshAge: 60 * 15,
    },
    user: {
      // Invoices, items, settings, sessions and accounts cascade in the database.
      deleteUser: { enabled: true },
    },
    secret:process.env.BETTER_AUTH_SECRET
});