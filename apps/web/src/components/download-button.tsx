"use client";

import { useEffect, useRef, useState } from "react";
import { drawablyButton } from "drawably";

import { RELEASE } from "@/data/release";
import { AppleMark, WindowsMark } from "./platform-icons";

type Platform = "windows" | "macos" | "other";

/**
 * Which desktop platform the visitor is on.
 *
 * Deliberately coarse. It answers "is this Windows or macOS", because those are
 * the two builds that exist and the only two that get a different link.
 * Everything else - Linux, Android, iOS, a browser we do not recognise - is
 * `other` and goes to the download page, which explains what is available
 * rather than guessing.
 *
 * No attempt is made to tell Apple silicon from Intel. The browser does not
 * reliably report it: Safari on an arm64 Mac running under Rosetta reports
 * Intel, `userAgentData.architecture` is Chromium-only and often blank, and a
 * wrong guess sends someone to a build that will not run. The download page
 * asks instead, and shows both dmgs.
 */
function detectPlatform(): Platform {
  if (typeof navigator === "undefined") {
    return "other";
  }
  const ua = navigator.userAgent;

  // iPadOS reports itself as "Macintosh". The touch-point count is the usual
  // way to tell it apart, and getting it wrong would offer a Mac installer to
  // an iPad.
  const isIPad = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;

  if (/Windows/i.test(ua)) return "windows";
  if (/Mac OS X|Macintosh/i.test(ua) && !isIPad) return "macos";
  return "other";
}

export interface DownloadButtonProps {
  /** Matches the button styles already used across the site. */
  variant?: "solid" | "outline";
  className?: string;
}

/**
 * The download call to action.
 *
 * ## Why this is an anchor and not the drawably button component
 *
 * `DrawablyButton` renders a `<button>`, and its props are `ComponentProps<"button">`,
 * so it cannot take an `href`. A download is a link, not an action: it has to
 * survive a middle-click and a "copy link address", work with the keyboard, and
 * work at all before JavaScript runs.
 *
 * drawably's vanilla `drawablyButton(element)` attaches its sketch to *any*
 * element, so this renders a real `<a>` and attaches the same chrome and the
 * same variants to it. The focus ring comes along too - drawably draws its own
 * on `:focus-visible` - so nothing is lost by not using the component.
 *
 * ## Why the label is decided after mount
 *
 * The server has no idea what the visitor is running, and guessing would make
 * the server's HTML disagree with the first client render. So the initial state
 * is the neutral one - "Download", pointing at the download page - and the
 * platform-specific version appears after mount. The markup therefore matches
 * on hydration, and a visitor without JavaScript still gets a link that works.
 */
export function DownloadButton({ variant = "solid", className = "" }: DownloadButtonProps) {
  const anchor = useRef<HTMLAnchorElement>(null);
  const [platform, setPlatform] = useState<Platform>("other");

  useEffect(() => {
    setPlatform(detectPlatform());
  }, []);

  useEffect(() => {
    const element = anchor.current;
    if (!element) {
      return;
    }
    const sketch = drawablyButton(element, { variant });
    return () => sketch.destroy();
  }, [variant]);

  // The direct link is used only when the installer is really in the release.
  // `null` means it is not, and pointing at a URL that 404s would be worse than
  // sending the visitor to the page that explains the situation.
  const windowsInstaller = RELEASE.installers["windows-x64"];
  const href =
    platform === "windows" && windowsInstaller
      ? windowsInstaller.url
      : platform === "macos"
        ? "/download#macos"
        : "/download";

  return (
    <a
      ref={anchor}
      href={href}
      className={[
        `drawably-button drawably-button--${variant}`,
        "gap-2",
        // drawably's own `.drawably-button` rule sets `outline: none` and draws
        // its focus ring instead - but only once its chrome is attached, which
        // happens after mount. Until then, and with JavaScript off, that rule
        // would leave the link with no focus indicator at all. This ring is
        // independent of drawably, so keyboard focus is always visible.
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2724d1]",
        className,
      ].join(" ")}
      // The accessible name stays "Download" whichever platform was detected:
      // the destination is announced, and the icon is decorative.
      aria-label="Download"
    >
      {platform === "windows" ? <WindowsMark /> : null}
      {platform === "macos" ? <AppleMark /> : null}
      <span>Download</span>
    </a>
  );
}
