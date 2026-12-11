import { describe, expect, it } from "vitest";
import { drawNav, fillShell, navHtml, cardHtml, iconHtml, wireNav, type Mode } from "../src/editor/shell-html";
import page from "../public/editor.html?raw";

describe("editor page shell", () => {
  it("has the tab bar and filter card written in, so the page doesn't jump when the script draws them", () => {
    expect(page).toContain(navHtml());
    expect(page).toContain(cardHtml());
    // Up to date: building again changes nothing (run node scripts/build-editor.mjs and commit if this fails).
    expect(fillShell(page)).toBe(page);
  });
  it("starts in Simple mode, as a first visit does", () => {
    expect(page).toMatch(/<body class="[^"]*\bmode-simple\b/);
    expect(navHtml()).toContain('data-tab="rules" title="Rules (R)" hidden');
    expect(navHtml("advanced")).not.toContain(" hidden");
  });
  it("hooks the mode switch and Find up to the editor", () => {
    const fake = (mode?: string) => { const fns: (() => void)[] = []; return { dataset: mode ? { mode } : {}, addEventListener: (_: "click", fn: () => void) => fns.push(fn), click: () => fns.forEach((f) => f()) }; };
    const simple = fake("simple"), advanced = fake("advanced"), find = fake();
    const picked: Mode[] = [];
    let found = 0;
    wireNav({ querySelectorAll: () => [simple, advanced], querySelector: () => find }, { mode: (m) => picked.push(m), find: () => found++ });
    advanced.click(); simple.click(); find.click();
    expect(picked).toEqual(["advanced", "simple"]);
    expect(found).toBe(1);
    // A page without the Find button still gets its mode switch.
    expect(() => wireNav({ querySelectorAll: () => [], querySelector: () => null }, { mode: () => {}, find: () => {} })).not.toThrow();
  });
  it("draws the bar in the asked mode before hooking it up", () => {
    const nav = { innerHTML: "", querySelectorAll: () => [], querySelector: () => null };
    drawNav(nav, "advanced", { mode: () => {}, find: () => {} });
    expect(nav.innerHTML).toBe(navHtml("advanced"));
  });
  it("draws unknown icons as the help icon and escapes the filter name", () => {
    expect(iconHtml("nope")).toBe(iconHtml("help"));
    expect(cardHtml('<b>"Mine" & yours</b>')).toContain("&lt;b&gt;&quot;Mine&quot; &amp; yours&lt;/b&gt;");
  });
  it("refuses a page without the markers", () => {
    expect(() => fillShell("<html></html>")).toThrow(/shell:/);
  });
});
