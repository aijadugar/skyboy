import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, PageShell } from "@/components/page-shell";
import { RELEASE } from "@/data/release";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Short answers about the Skyboy download, unsigned installers, macOS, agent settings, and privacy.",
};

const FAQ = [
  {
    q: "Is there a download?",
    a: `Yes. ${RELEASE.version} is out for Windows 10/11, on the download page, with its size and SHA-256. It is an early release and it is unsigned.`,
  },
  {
    q: "Why is it unsigned?",
    a: "There is no code-signing certificate yet, so Windows SmartScreen and macOS Gatekeeper will both warn you. The warning is honest: it means nobody has vouched for the binary. You can check the SHA-256 yourself, read the source, or build it — all three are on the download page. Do not turn off SmartScreen or Gatekeeper to install anything.",
  },
  {
    q: "Is there a Mac version?",
    a: "Not yet. The macOS build needs code signing in place before it is worth publishing, and that is not done. There is no Apple silicon or Intel download, and nothing to work around. Join the waitlist and you will get one note when there is.",
  },
  {
    q: "Does Skyboy need a command line?",
    a: "No. Setup happens in the app. A small helper program is installed so Claude Code and Codex have something to call, but you never run it yourself.",
  },
  {
    q: "Do Claude Code and Codex report the same things?",
    a: "No. Claude Code reports all four moments: task finished, needs permission, needs input and errors. Codex reports one — task finished. Codex has no hook or notification for the other three, so Skyboy cannot invent them.",
  },
  {
    q: "Can it break my agent settings?",
    a: "Skyboy backs up the config before changing it and can restore that backup from the app. It keeps your existing hooks, is safe to enable twice, and turning it off removes only its own entries.",
  },
  {
    q: "Will it keep sending prompts forever?",
    a: "There is no prompt queue yet — it is the next release. When it lands, every queue will have a step limit and a time limit, and a stop button that stays visible.",
  },
  {
    q: "Is my code sent anywhere?",
    a: "No. The desktop app makes no network calls of its own, and the helper it installs only talks to the app over a local socket. Phone push is not in this release; when it arrives it will be off until you turn it on, and this answer will say exactly what leaves your machine.",
  },
  {
    q: "Does it work with ChatGPT or Claude in the browser?",
    a: "No. Those chats have no local hooks. Skyboy covers local coding agents, starting with Claude Code and Codex.",
  },
  {
    q: "What if my computer is asleep?",
    a: "Alerts are best effort. A sleeping or offline computer cannot send one, and the app cannot wake itself to do it.",
  },
];

export default function FaqPage() {
  return (
    <PageShell current="/faq">
      <PageHeader
        eyebrow="FAQ"
        title="Short answers."
        lede={`${RELEASE.version} is out for Windows. Where an answer describes something that is not in the build yet, it says so.`}
      />
      <div className="mt-10 max-w-3xl divide-y divide-hairline border-y border-hairline">
        {FAQ.map((item) => (
          <details key={item.q} className="group py-4">
            <summary className="cursor-pointer list-none text-lg font-semibold tracking-tight text-ink [&::-webkit-details-marker]:hidden">
              <span className="mr-3 font-mono text-xs text-pen group-open:hidden">+</span>
              <span className="mr-3 hidden font-mono text-xs text-pen group-open:inline">–</span>
              {item.q}
            </summary>
            <p className="mt-3 max-w-[62ch] pl-6 text-sm leading-relaxed text-body">{item.a}</p>
          </details>
        ))}
      </div>
      <p className="mt-8 text-sm text-body">
        Something else?{" "}
        <Link
          href="/contact"
          className="text-pen underline decoration-hairline underline-offset-2 hover:decoration-pen"
        >
          Write to contact@skyboy.in
        </Link>
        .
      </p>
    </PageShell>
  );
}
