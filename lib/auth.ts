import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { jwt } from "better-auth/plugins";
import { mcp } from "@better-auth/mcp";
import { cimd } from "@better-auth/cimd";
import { fetchClientMetadataResource } from "@better-auth/cimd/node";
// import { PrismaClient } from "@/generated/prisma/client";
import { prisma } from "./prisma"
import { resend } from "./resend";
import { escapeHtml } from "./escape-html";
import { revokeAiAccess } from "./oauth-revoke";
import { createAuthMiddleware } from "better-auth/api";
import { after } from "next/server";

/**
 * Sends an auth email and reports failures in the logs (Resend returns
 * errors instead of throwing). Runs as a background task (see
 * advanced.backgroundTasks), so "send reset link" answers just as fast for an
 * unknown address as for a real one.
 */
async function sendAuthEmail(kind: string, email: { to: string; subject: string; html: string }) {
  const { error } = await resend.emails.send({ from: process.env.EMAIL_FROM!, ...email });
  if (error) console.error(`Auth email (${kind}) failed`, error);
}

/** Keeps a background task alive after the response on Vercel (Next's after()). */
function runAfterResponse(task: Promise<unknown>) {
  const logged = task.catch((e) => console.error("Auth background task failed", e));
  try {
    after(logged);
  } catch {
    // Outside a request (scripts): the promise still runs, errors are logged.
  }
}


const APP_URL = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** The MCP server AI tools connect to; access tokens are bound to this URL. */
export const MCP_RESOURCE = `${APP_URL}/api/mcp`;

export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    // The JWT plugin signs MCP access tokens only: no browser session JWTs.
    disabledPaths: ["/token"],
    plugins: [
      jwt({ disableSettingJwtHeader: true }),
      // Sign-in for AI tools (ChatGPT, Claude, ...) connecting to /api/mcp:
      // they open /signin, then /consent, and get a token for MCP_RESOURCE.
      mcp({
        loginPage: "/signin",
        consentPage: "/consent",
        resource: MCP_RESOURCE,
        // Listed explicitly: left out, allowedScopes is saved as null, which
        // Prisma rejects for a String[] column. These are all the scopes.
        resources: [
          {
            identifier: MCP_RESOURCE,
            name: "Invoice Engine",
            allowedScopes: ["openid", "profile", "email", "offline_access"],
          },
        ],
        // MCP apps register themselves: CIMD (below) for newer clients,
        // open dynamic registration for the rest.
        allowDynamicClientRegistration: true,
        allowUnauthenticatedClientRegistration: true,
        // Lets /signin show which AI tool is connecting before login.
        allowPublicClientPrelogin: true,
      }),
      cimd({
        fetchClientMetadataResource,
        metadataProfile: "mcp-2026-07-28",
      }),
    ],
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
        await sendAuthEmail("verify", {
          to: user.email,
          subject: "Confirm your email — Invoice Engine",
          html: `
            <p>Hi ${escapeHtml(user.name || "there")},</p>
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
        // A reset is often done because someone else got in: sign out every
        // browser and cut off connected AI apps too.
        revokeSessionsOnPasswordReset: true,
        onPasswordReset: async ({ user }) => {
          await revokeAiAccess(user.id);
        },
        sendResetPassword: async ({ user, url }) => {
          await sendAuthEmail("reset", {
            to: user.email,
            subject: "Reset your password — Invoice Engine",
            html: `
              <p>Hi ${escapeHtml(user.name || "there")},</p>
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
    // Stored in Postgres (RateLimit model) so limits hold across Vercel's
    // serverless instances and redeploys. Password-reset responses stay generic, so a 429 never reveals whether
    // an account exists.
    advanced: {
      backgroundTasks: { handler: runAfterResponse },
    },
    rateLimit: {
      enabled: true,
      storage: "database",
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
    hooks: {
      // Changing the password from Settings also cuts off connected AI apps.
      after: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/change-password") return;
        const userId = ctx.context.session?.user.id;
        const failed = ctx.context.returned instanceof Error;
        if (userId && !failed) await revokeAiAccess(userId);
      }),
    },
    databaseHooks: {
      user: {
        create: { before: async (user) => ({ data: { ...user, name: cleanName(user.name) } }) },
        update: {
          before: async (user) =>
            typeof user.name === "string"
              ? { data: { ...user, name: cleanName(user.name) } }
              : { data: user },
        },
      },
    },
    user: {
      // Invoices, items, settings, sessions and accounts cascade in the database.
      deleteUser: { enabled: true },
    },
    secret:process.env.BETTER_AUTH_SECRET
});

/** Names go into emails: drop angle brackets and cap the length. */
function cleanName(name: unknown): string {
  return String(name ?? "").replace(/[<>]/g, "").trim().slice(0, 100);
}
