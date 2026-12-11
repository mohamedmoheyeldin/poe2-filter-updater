import { describe, expect, it } from "vitest";
import { fillShell, navHtml, cardHtml } from "../src/editor/shell-html";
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
});
