/**
 * "Install with the app": opens the desktop app with this filter, where the player confirms and it
 * installs (and, with Adaptive Filtering, keeps it fitted). Only on Windows, Mac and Linux
 * computers; phones and consoles never see it. The link itself is made in @shared/app-link.
 */
import { useState } from "react";
import { Monitor01 } from "@untitledui/icons";
import { Button } from "@/components/base/buttons/button";
import { canInstallWithApp, openInApp } from "@shared/app-link";

type Size = "sm" | "md" | "lg" | "xl";
type Color = "primary" | "secondary" | "tertiary";

export function InstallWithApp({ link, size = "lg", color = "primary", disabled = false }: {
  /** The poe2filters:// link (made when pressed: a share code can take a moment), or null when the app can't take it. */
  link: () => string | null | Promise<string | null>;
  size?: Size;
  color?: Color;
  disabled?: boolean;
}) {
  const [note, setNote] = useState<"" | "opening" | "opened" | "unsure" | "too-big">("");
  if (!canInstallWithApp()) return null;
  const press = async () => {
    const url = await link();
    if (!url) { setNote("too-big"); return; }
    setNote("opening");
    openInApp(url, setNote);
  };
  return (
    <>
      <Button size={size} color={color} iconLeading={Monitor01} isDisabled={disabled} onClick={() => void press()}>Install with the app</Button>
      {note && <InstallNote note={note} />}
    </>
  );
}

function InstallNote({ note }: { note: "opening" | "opened" | "unsure" | "too-big" }) {
  const get = <a className="underline hover:text-secondary" href="/desktop">Get the free desktop app</a>;
  return (
    <p role="status" className="w-full text-center text-sm text-tertiary">
      {note === "too-big" ? <>This filter has too many changes for a link. Copy its link instead and paste it in the app.</>
        : note === "opening" ? <>Opening the desktop app… If your browser asks, choose Open.</>
        : note === "opened" ? <>Check the desktop app: it asks before it installs anything. Nothing happened? {get} (Windows, Mac and Linux).</>
        : <>Didn't open? {get} for Windows, Mac or Linux, then press this again.</>}
    </p>
  );
}
