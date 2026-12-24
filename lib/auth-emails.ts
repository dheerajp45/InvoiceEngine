import { emailParagraph, renderEmail, renderEmailText } from "./email-layout";

// Account emails sent by Better Auth (lib/auth.ts), in the shared layout.

function greeting(name?: string | null) {
  return `Hi ${name?.trim() || "there"},`;
}

const VERIFY = {
  heading: "Confirm your email",
  body: "Please confirm your email address. Your account already works; confirming is only needed before you email invoices to clients.",
  button: "Confirm my email",
  footer: "If you didn't create an Invoice Engine account, you can ignore this email.",
};

const RESET = {
  heading: "Reset your password",
  body: "We got a request to reset your password. Use the button below to choose a new one. Resetting it signs you out everywhere and disconnects your AI apps.",
  button: "Reset my password",
  footer: "If you didn't ask for this, you can ignore this email. Your password stays the same.",
};

export function verifyEmailHtml(name: string | null | undefined, url: string) {
  return renderEmail({
    preheader: "Confirm your email to start sending invoices to clients.",
    heading: VERIFY.heading,
    bodyHtml: emailParagraph(greeting(name)) + emailParagraph(VERIFY.body),
    button: { label: VERIFY.button, url },
    footerNote: VERIFY.footer,
  });
}

export function verifyEmailText(name: string | null | undefined, url: string) {
  return renderEmailText({
    heading: VERIFY.heading,
    lines: [greeting(name), "", VERIFY.body],
    button: { label: VERIFY.button, url },
    footerNote: VERIFY.footer,
  });
}

export function resetEmailHtml(name: string | null | undefined, url: string) {
  return renderEmail({
    preheader: "Choose a new password for Invoice Engine.",
    heading: RESET.heading,
    bodyHtml: emailParagraph(greeting(name)) + emailParagraph(RESET.body),
    button: { label: RESET.button, url },
    footerNote: RESET.footer,
  });
}

export function resetEmailText(name: string | null | undefined, url: string) {
  return renderEmailText({
    heading: RESET.heading,
    lines: [greeting(name), "", RESET.body],
    button: { label: RESET.button, url },
    footerNote: RESET.footer,
  });
}
