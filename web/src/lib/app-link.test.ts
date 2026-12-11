import { describe, expect, it } from "vitest";
import { appInstallLink } from "./app-link";

describe("install with the app links", () => {
  it("makes the link the app understands", () => {
    expect(appInstallLink({ filter: "flt_p2f_emberforge" })).toBe("poe2filters://install?filter=flt_p2f_emberforge");
    expect(appInstallLink({ code: "AbCdEfGhIjKlMnOp_-12" })).toBe("poe2filters://install?code=AbCdEfGhIjKlMnOp_-12");
  });
  it("refuses anything else", () => {
    expect(appInstallLink({ filter: "../x" })).toBeNull();
    expect(appInstallLink({ filter: "" })).toBeNull();
    expect(appInstallLink({ code: "short" })).toBeNull();
    expect(appInstallLink({ code: "a".repeat(2000) })).toBeNull();
  });
});
