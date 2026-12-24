/**
 * Copies text. If the browser blocks the clipboard (permissions, HTTP preview,
 * older in-app browsers), opens a prompt with the text selected so the person
 * can copy it by hand. Returns true only when the clipboard write worked.
 */
export async function copyToClipboard(
  text: string,
  promptLabel = "Copy this"
): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    window.prompt(promptLabel, text);
    return false;
  }
}
