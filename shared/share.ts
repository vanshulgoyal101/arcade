// Native share helper. Prefers the Web Share API with an image file so the OS
// share sheet pops up immediately; degrades to sharing text, then to copying
// the image (and finally the text) to the clipboard.

export { copyToClipboard } from './clipboard';
import { copyToClipboard } from './clipboard';
import { track } from './telemetry';

export type ShareOutcome = 'shared' | 'cancelled' | 'copied-image' | 'copied-text' | 'failed';

export interface ShareResultOptions {
  /** Title for the share sheet, and the name used in the default caption. */
  title: string;
  /** Optional caption override. Defaults to a clean, spoiler-free invitation. */
  text?: string;
  /** Clean URL of the game. */
  url?: string;
  /** Generated snippet image; when present it is the primary payload. */
  blob?: Blob | null;
  /** File name used for the shared/clipboard image. */
  filename?: string;
}

interface ShareCapableNavigator extends Navigator {
  share(data?: ShareData): Promise<void>;
  canShare(data?: ShareData): boolean;
}

function isAbort(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError';
}

// Desktop browsers (notably Brave/Chromium) "support" sharing files but many
// share targets paste the image's local temp path into the message body
// instead of attaching it — so only attach the image on mobile, where Web Share
// renders it as a real image. Desktop shares clean text + URL.
function isMobileLike(): boolean {
  const uaData = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData;
  if (uaData && typeof uaData.mobile === 'boolean') return uaData.mobile;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

export async function shareResult(opts: ShareResultOptions): Promise<ShareOutcome> {
  track('interaction', 'share');
  const { title, text, url, blob, filename = 'result.png' } = opts;
  const nav = navigator as ShareCapableNavigator;
  const canShare = typeof nav.canShare === 'function';
  const canNativeShare = typeof nav.share === 'function';
  // Keep the caption short and clean — the image carries the result, and the
  // URL is the only link we add.
  const message = text ?? `Play ${title} on Tiny Arcade`;
  const caption = url ? `${message}\n${url}` : message;
  const file = blob ? new File([blob], filename, { type: blob.type || 'image/png' }) : null;

  // 1. Mobile: native share sheet with the image attached.
  if (file && isMobileLike() && canNativeShare && canShare) {
    try {
      if (nav.canShare({ files: [file] })) {
        await nav.share({ title, text: caption, files: [file] });
        return 'shared';
      }
    } catch (err) {
      if (isAbort(err)) return 'cancelled';
    }
  }
  if (canNativeShare) {
    // 2. Native share sheet, clean text + link (no file — avoids the path leak).
    try {
      await nav.share({ title, text: message, url });
      return 'shared';
    } catch (err) {
      if (isAbort(err)) return 'cancelled';
    }
  }

  // 3. Copy the image to the clipboard.
  if (blob && typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type || 'image/png']: blob }),
      ]);
      return 'copied-image';
    } catch {
      // fall through to text
    }
  }

  // 4. Copy the caption text.
  const ok = await copyToClipboard(caption);
  return ok ? 'copied-text' : 'failed';
}

/** Friendly toast message for a share outcome. */
export function shareToast(outcome: ShareOutcome): string {
  switch (outcome) {
    case 'shared':
      return 'Shared!';
    case 'cancelled':
      return 'Sharing cancelled';
    case 'copied-image':
      return 'Image copied to clipboard!';
    case 'copied-text':
      return 'Result copied to clipboard!';
    default:
      return 'Could not share';
  }
}
