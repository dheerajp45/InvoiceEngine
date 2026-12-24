import { escapeHtml } from "./escape-html";

/**
 * One branded shell for every email we send, matching the site theme
 * (brand teal on white, gray text). Table-based with inline styles so it
 * renders in Gmail, Outlook and phone mail apps.
 *
 * `bodyHtml` is trusted markup built by the caller: escape any user text in it
 * with `escapeHtml` (or use the helpers below, which escape for you).
 */

const BRAND = "#0f766e";
const BRAND_DEEP = "#134e4a";
const BRAND_SOFT = "#f0fdfa";
const BRAND_LINE = "#ccfbf1";
const INK = "#111827";
const MUTED = "#4b5563";
const SUBTLE = "#6b7280";
const RULE = "#e5e7eb";
const PAGE_BG = "#f3f4f6";
const FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

function siteUrl() {
  return (
    process.env.APP_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "https://invoice-engine.app"
  ).replace(/\/$/, "");
}

export type EmailButton = { label: string; url: string };

export type EmailContent = {
  /** Hidden preview line shown next to the subject in the inbox. */
  preheader: string;
  heading: string;
  bodyHtml: string;
  button?: EmailButton;
  /** Outlined button next to the main one, e.g. "Download PDF". */
  secondaryButton?: EmailButton;
  /**
   * The business an invoice email is from. Shown large in the header with
   * "via Invoice Engine"; account emails leave it out and show our logo.
   */
  sender?: string;
  /** Small print under the card, e.g. why the reader got this email. */
  footerNote?: string;
};

export function emailParagraph(text: string) {
  return `<p style="margin:0 0 14px;font-size:15px;line-height:24px;color:${MUTED};">${escapeHtml(text)}</p>`;
}

/** The big "amount due" block at the top of an invoice email. */
export function emailAmountBlock(parts: {
  label: string;
  amount: string;
  caption?: string;
}) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 20px;">
    <tr>
      <td bgcolor="${BRAND_SOFT}" style="padding:18px 20px;background:${BRAND_SOFT};border:1px solid ${BRAND_LINE};border-radius:10px;">
        <p style="margin:0 0 4px;font-size:12px;line-height:16px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${BRAND};">${escapeHtml(parts.label)}</p>
        <p style="margin:0;font-size:30px;line-height:38px;font-weight:700;color:${BRAND_DEEP};">${escapeHtml(parts.amount)}</p>
        ${parts.caption ? `<p style="margin:4px 0 0;font-size:13px;line-height:20px;color:${MUTED};">${escapeHtml(parts.caption)}</p>` : ""}
      </td>
    </tr>
  </table>`;
}

/** Label/value rows with thin rules (e.g. invoice number, date, billed to). */
export function emailDetailsTable(
  rows: { label: string; value: string; strong?: boolean }[]
) {
  const cells = rows
    .map(
      (row) => `
        <tr>
          <td style="padding:11px 0;border-bottom:1px solid ${RULE};font-size:14px;line-height:20px;color:${SUBTLE};">${escapeHtml(row.label)}</td>
          <td align="right" style="padding:11px 0;border-bottom:1px solid ${RULE};font-size:14px;line-height:20px;font-weight:${row.strong ? "700" : "600"};color:${INK};">${escapeHtml(row.value)}</td>
        </tr>`
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;border-top:1px solid ${RULE};">${cells}</table>`;
}

function primaryButtonCell(button: EmailButton) {
  const url = escapeHtml(button.url);
  const label = escapeHtml(button.label);
  return `<td align="center" bgcolor="${BRAND}" style="border-radius:8px;">
          <!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${url}" style="height:44px;v-text-anchor:middle;width:200px;" arcsize="18%" fillcolor="${BRAND}" stroke="f"><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:15px;font-weight:bold;">${label}</center></v:roundrect><![endif]-->
          <!--[if !mso]><!-->
          <a href="${url}" style="display:inline-block;padding:12px 24px;font-family:${FONT};font-size:15px;font-weight:600;line-height:20px;color:#ffffff;text-decoration:none;border-radius:8px;background:${BRAND};">${label}</a>
          <!--<![endif]-->
        </td>`;
}

function secondaryButtonCell(button: EmailButton) {
  const url = escapeHtml(button.url);
  const label = escapeHtml(button.label);
  return `<td align="center" style="border:1px solid #d1d5db;border-radius:8px;">
          <a href="${url}" style="display:inline-block;padding:11px 22px;font-family:${FONT};font-size:15px;font-weight:600;line-height:20px;color:${INK};text-decoration:none;border-radius:8px;">${label}</a>
        </td>`;
}

function buttonsHtml(button: EmailButton, secondary?: EmailButton) {
  const url = escapeHtml(button.url);
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 18px;">
      <tr>
        ${primaryButtonCell(button)}
        ${secondary ? `<td width="10" style="width:10px;font-size:0;line-height:0;">&nbsp;</td>${secondaryButtonCell(secondary)}` : ""}
      </tr>
    </table>
    <p style="margin:0 0 18px;font-size:12px;line-height:18px;color:${SUBTLE};">Button not working? Copy this link: <a href="${url}" style="color:${BRAND};word-break:break-all;">${url}</a></p>`;
}

function headerHtml(base: string, sender?: string) {
  if (sender) {
    const initial = escapeHtml(sender.trim().charAt(0).toUpperCase() || "I");
    return `<table role="presentation" cellpadding="0" cellspacing="0">
      <tr>
        <td width="36" height="36" align="center" valign="middle" bgcolor="${BRAND}" style="width:36px;height:36px;border-radius:8px;background:${BRAND};font-size:17px;font-weight:700;color:#ffffff;">${initial}</td>
        <td style="padding-left:12px;">
          <p style="margin:0;font-size:17px;line-height:22px;font-weight:700;color:${INK};">${escapeHtml(sender)}</p>
          <p style="margin:0;font-size:12px;line-height:16px;color:${SUBTLE};">via <a href="${escapeHtml(base)}" style="color:${SUBTLE};text-decoration:underline;">Invoice Engine</a></p>
        </td>
      </tr>
    </table>`;
  }
  return `<a href="${escapeHtml(base)}" style="text-decoration:none;">
      <img src="${escapeHtml(base)}/icon-192.png" width="30" height="30" alt="" style="vertical-align:middle;border:0;border-radius:7px;">
      <span style="vertical-align:middle;margin-left:8px;font-size:17px;font-weight:700;color:${INK};">Invoice <span style="color:${BRAND};">Engine</span></span>
    </a>`;
}

export function renderEmail({
  preheader,
  heading,
  bodyHtml,
  button,
  secondaryButton,
  sender,
  footerNote,
}: EmailContent) {
  const base = siteUrl();
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background:${PAGE_BG};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAGE_BG};">
  <tr>
    <td align="center" style="padding:32px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font-family:${FONT};">
        <tr>
          <td bgcolor="#ffffff" style="background:#ffffff;border:1px solid ${RULE};border-radius:12px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding:24px 32px 20px;border-bottom:1px solid ${RULE};">
                  ${headerHtml(base, sender)}
                </td>
              </tr>
              <tr>
                <td style="padding:28px 32px 12px;">
                  <h1 style="margin:0 0 16px;font-size:22px;line-height:30px;font-weight:700;color:${INK};">${escapeHtml(heading)}</h1>
                  ${bodyHtml}
                  ${button ? buttonsHtml(button, secondaryButton) : ""}
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 8px 0;font-size:12px;line-height:18px;color:${SUBTLE};">
            ${footerNote ? `<p style="margin:0 0 6px;">${escapeHtml(footerNote)}</p>` : ""}
            <p style="margin:0;">Sent with <a href="${escapeHtml(base)}" style="color:${BRAND};text-decoration:none;">Invoice Engine</a> · free invoices with PDF, share links and email.</p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

/** Plain-text twin of an email for clients that don't show HTML. */
export function renderEmailText(parts: {
  heading: string;
  lines: string[];
  button?: EmailButton;
  secondaryButton?: EmailButton;
  footerNote?: string;
}) {
  return [
    parts.heading,
    "",
    ...parts.lines,
    ...(parts.button ? ["", `${parts.button.label}: ${parts.button.url}`] : []),
    ...(parts.secondaryButton
      ? [`${parts.secondaryButton.label}: ${parts.secondaryButton.url}`]
      : []),
    "",
    ...(parts.footerNote ? [parts.footerNote] : []),
    "Sent with Invoice Engine",
  ].join("\n");
}
