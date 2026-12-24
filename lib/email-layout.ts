import { escapeHtml } from "./escape-html";

/**
 * One branded shell for every email we send, matching the site theme
 * (brand teal on white, gray text). Table-based with inline styles so it
 * renders in Gmail, Outlook and phone mail apps.
 *
 * `bodyHtml` is trusted markup built by the caller: escape any user text in it
 * with `escapeHtml` (or build rows with `emailDetailsTable`).
 */

const BRAND = "#0f766e";
const BRAND_SOFT = "#f0fdfa";
const BRAND_LINE = "#ccfbf1";
const INK = "#111827";
const MUTED = "#4b5563";
const SUBTLE = "#6b7280";
const RULE = "#e5e7eb";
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
  footerNote?: string;
};

export function emailParagraph(text: string) {
  return `<p style="margin:0 0 14px;font-size:15px;line-height:24px;color:${MUTED};">${escapeHtml(text)}</p>`;
}

/** A soft teal card of label/value rows (e.g. invoice summary). */
export function emailDetailsTable(
  rows: { label: string; value: string; strong?: boolean }[]
) {
  const cells = rows
    .map(
      (row, index) => `
        <tr>
          <td style="padding:10px 16px;${index ? `border-top:1px solid ${BRAND_LINE};` : ""}font-size:13px;color:${SUBTLE};">${escapeHtml(row.label)}</td>
          <td align="right" style="padding:10px 16px;${index ? `border-top:1px solid ${BRAND_LINE};` : ""}font-size:${row.strong ? "17px" : "14px"};font-weight:${row.strong ? "700" : "600"};color:${row.strong ? BRAND : INK};">${escapeHtml(row.value)}</td>
        </tr>`
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;background:${BRAND_SOFT};border:1px solid ${BRAND_LINE};border-radius:10px;border-collapse:separate;">${cells}</table>`;
}

function buttonHtml(button: EmailButton) {
  const url = escapeHtml(button.url);
  const label = escapeHtml(button.label);
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 22px;">
      <tr>
        <td align="center" bgcolor="${BRAND}" style="border-radius:999px;">
          <!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${url}" style="height:44px;v-text-anchor:middle;width:220px;" arcsize="50%" fillcolor="${BRAND}" stroke="f"><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:15px;font-weight:bold;">${label}</center></v:roundrect><![endif]-->
          <!--[if !mso]><!-->
          <a href="${url}" style="display:inline-block;padding:12px 26px;font-family:${FONT};font-size:15px;font-weight:600;line-height:20px;color:#ffffff;text-decoration:none;border-radius:999px;background:${BRAND};">${label}</a>
          <!--<![endif]-->
        </td>
      </tr>
    </table>
    <p style="margin:0 0 14px;font-size:12px;line-height:18px;color:${SUBTLE};">Button not working? Copy this link: <a href="${url}" style="color:${BRAND};word-break:break-all;">${url}</a></p>`;
}

export function renderEmail({
  preheader,
  heading,
  bodyHtml,
  button,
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
<body style="margin:0;padding:0;background:#f9fafb;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;">
  <tr>
    <td align="center" style="padding:28px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font-family:${FONT};">
        <tr>
          <td style="padding:0 4px 18px;">
            <a href="${escapeHtml(base)}" style="text-decoration:none;">
              <img src="${escapeHtml(base)}/icon-192.png" width="28" height="28" alt="" style="vertical-align:middle;border:0;border-radius:6px;">
              <span style="vertical-align:middle;margin-left:8px;font-size:16px;font-weight:700;color:${INK};">Invoice <span style="color:${BRAND};">Engine</span></span>
            </a>
          </td>
        </tr>
        <tr>
          <td style="background:#ffffff;border:1px solid ${RULE};border-radius:14px;border-top:4px solid ${BRAND};padding:30px 28px 14px;">
            <h1 style="margin:0 0 16px;font-size:22px;line-height:30px;font-weight:700;color:${INK};">${escapeHtml(heading)}</h1>
            ${bodyHtml}
            ${button ? buttonHtml(button) : ""}
          </td>
        </tr>
        <tr>
          <td style="padding:18px 6px 0;font-size:12px;line-height:18px;color:${SUBTLE};">
            ${footerNote ? `${escapeHtml(footerNote)}<br>` : ""}
            Sent with <a href="${escapeHtml(base)}" style="color:${BRAND};text-decoration:none;">Invoice Engine</a>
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
  footerNote?: string;
}) {
  return [
    parts.heading,
    "",
    ...parts.lines,
    ...(parts.button ? ["", `${parts.button.label}: ${parts.button.url}`] : []),
    "",
    ...(parts.footerNote ? [parts.footerNote] : []),
    "Sent with Invoice Engine",
  ].join("\n");
}
