/**
 * "Install with the app": opens the desktop app (the release after Beta V9 and newer) on its Filters page with this
 * filter in the "add from a link" box, through the poe2filters:// link the app registers. The app
 * checks the filter with the site and the player still presses Install there.
 *
 * A browser can't tell whether an app answered a link, so `openInApp` watches for the page losing
 * focus (the browser asks to open the app, or the app comes to the front). If nothing happens it
 * resolves false and the page offers the Desktop app page instead.
 */

/** The link for a listed filter (by id) or an editor share code. */
export function appInstallLink(what: { filter: string } | { code: string }): string | null {
  const ok = (v: string, max: number) => v.length > 0 && v.length <= max && /^[\w-]+$/.test(v);
  if ("filter" in what) return ok(what.filter, 80) ? `poe2filters://install?filter=${what.filter}` : null;
  // Very long links get cut off by some systems; those share codes use the editor's own copy link.
  return ok(what.code, 1800) && what.code.length >= 16 ? `poe2filters://install?code=${what.code}` : null;
}

/** The desktop app runs on Windows, macOS and Linux only. */
export function appLinkSupported(): boolean {
  if (typeof navigator === "undefined") return false;
  const uaData = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData;
  if (uaData?.mobile) return false;
  return !/Android|iPhone|iPad|iPod|PlayStation|Xbox/i.test(navigator.userAgent);
}

/** Opens the link. Resolves true when the page lost focus (the app or the browser's prompt took over). */
export function openInApp(link: string, wait = 2500): Promise<boolean> {
  return new Promise((resolve) => {
    let left = false;
    const away = () => { left = true; };
    window.addEventListener("blur", away, { once: true });
    document.addEventListener("visibilitychange", away, { once: true });
    window.location.href = link;
    setTimeout(() => {
      window.removeEventListener("blur", away);
      document.removeEventListener("visibilitychange", away);
      resolve(left || !document.hasFocus());
    }, wait);
  });
}
