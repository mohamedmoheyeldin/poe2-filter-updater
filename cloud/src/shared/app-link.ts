/**
 * "Install with the app": a poe2filters://install link that opens the desktop app with a filter,
 * ready to install after the player confirms there. The app checks every part of the link again
 * (src-tauri/src/deeplink.rs); keep the two in step.
 *
 * - { filter: id }: one of the site's filters (/f/<id>).
 * - { code, auto?, cls?, level? }: the editor's share code; with Adaptive Filtering, cls is ""
 *   (read from the game), "all" (any class) or a class name, and level a fixed strictness 0-6.
 */
export const APP_SCHEME = "poe2filters";
/** The app takes links up to this long (Windows hands them over on the command line). */
export const APP_LINK_MAX = 30_000;

export type AppLinkParts = { filter: string } | { code: string; auto?: boolean; cls?: string; level?: number };

const ID = /^[A-Za-z0-9_-]+$/;

/** The link, or null when the app couldn't take it (too long, or a part it would refuse). */
export function appInstallLink(p: AppLinkParts): string | null {
  let url: string;
  if ("filter" in p) {
    if (!p.filter || p.filter.length > 80 || !ID.test(p.filter)) return null;
    url = `${APP_SCHEME}://install?filter=${p.filter}`;
  } else {
    if (p.code.length < 16 || !ID.test(p.code)) return null;
    url = `${APP_SCHEME}://install?f=${p.code}`;
    if (p.auto) {
      const cls = p.cls ?? "";
      if (cls.length > 20 || !/^[A-Za-z]*$/.test(cls)) return null;
      url += `&auto=1&cls=${cls}`;
      if (p.level !== undefined && p.level !== null) {
        if (!Number.isInteger(p.level) || p.level < 0 || p.level > 6) return null;
        url += `&level=${p.level}`;
      }
    }
  }
  return url.length <= APP_LINK_MAX ? url : null;
}

/**
 * The app runs on Windows, Mac and Linux computers only. Phones, tablets, consoles and
 * Chromebooks never see the button (console players download or sync to their account instead).
 */
export function canInstallWithApp(ua = typeof navigator === "undefined" ? "" : navigator.userAgent, touchPoints = typeof navigator === "undefined" ? 0 : navigator.maxTouchPoints ?? 0): boolean {
  if (/Android|iPhone|iPad|iPod|Mobile|CrOS|PlayStation|Xbox|Nintendo|SMART-TV|SmartTV|Tizen|Web0S/i.test(ua)) return false;
  // iPadOS asks for desktop pages as a Mac: a Mac has no touch screen.
  if (/Macintosh/.test(ua)) return touchPoints <= 1;
  return /Windows NT|Linux|X11/.test(ua);
}

/**
 * Open the link. The browser may ask first ("Open PoE2-Filter?"). There's no way to know for sure
 * that the app opened, so `done` is told "opened" when the page lost focus soon after (the app
 * came to the front), else "unsure" after a few seconds: then point to the download.
 */
export function openInApp(url: string, done: (result: "opened" | "unsure") => void, wait = 4000): void {
  let settled = false;
  const finish = (r: "opened" | "unsure") => {
    if (settled) return;
    settled = true;
    window.removeEventListener("blur", onBlur);
    document.removeEventListener("visibilitychange", onHide);
    clearTimeout(timer);
    done(r);
  };
  const onBlur = () => finish("opened");
  const onHide = () => { if (document.hidden) finish("opened"); };
  window.addEventListener("blur", onBlur);
  document.addEventListener("visibilitychange", onHide);
  const timer = setTimeout(() => finish("unsure"), wait);
  window.location.href = url;
}
