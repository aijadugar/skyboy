import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, PageShell } from "@/components/page-shell";
import { RELEASE, formatReleaseDate } from "@/data/release";

export const metadata: Metadata = {
  title: "Changelog",
  description: `Skyboy release history. ${RELEASE.version} is out for Windows; macOS and the prompt queue come later.`,
};

/** What shipped in 0.1.0. Every line is something the build does today. */
const RELEASED = [
  "A Windows 10/11 installer, x64. Unsigned for now: no code-signing certificate yet.",
  "Alerts for Claude Code on all four moments: task finished, needs permission, needs input, and errors.",
  "Alerts for Codex on one moment: task finished. Codex has no hook or notification for the other three.",
  "Built-in sounds with preview, a repeating ring with an interval and a time limit, and a native desktop notification.",
  "Per-agent and per-moment alert settings, with a test button that fires the real thing.",
  "A session list, a pause-all switch, and a tray icon that keeps Skyboy running with the window closed.",
  "A local history and an audit log. Agent configuration is edited in place, backed up first, and reversible from the app.",
];

/** Named so nobody has to guess whether something is in the build. */
const NOT_YET = [
  "macOS, which needs code signing before it is worth publishing",
  "The prompt queue",
  "Phone push",
  "Voice announcements and webhooks",
  "Automatic updates",
  "Accounts and sign-in — the Account screen is a placeholder",
];

const ROADMAP = [
  {
    version: "v0.2",
    title: "Prompt queue",
    items: ["Sequential queue with step and time limits", "Pause points", "Audit log"],
  },
  {
    version: "v0.3",
    title: "Phone and safety",
    items: [
      "ntfy phone push",
      "Conditional steps",
      "Pause and resume when an agent hits a usage limit",
      "Git checkpoints",
    ],
  },
  {
    version: "v0.4 and later",
    title: "Further out",
    items: [
      "macOS, with signing",
      "Templates, voice announcements, webhooks, and escalating alerts",
      "A mobile companion that can reply and approve",
      "Stuck-agent detection",
      "Gemini CLI, Cursor, and Linux",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <PageShell current="/changelog">
      <PageHeader
        eyebrow="Changelog"
        title={`${RELEASE.version} is out.`}
        lede={`Released ${formatReleaseDate(RELEASE.publishedAt)}, for Windows. The roadmap below is the order of work, not a set of released builds.`}
      />

      <article className="mt-12 max-w-2xl border-l-2 border-pen pl-5">
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          {RELEASE.version} — notifications
        </h2>
        <p className="mt-1 font-mono text-xs text-mute">
          {formatReleaseDate(RELEASE.publishedAt)} ·{" "}
          <a
            href={RELEASE.notesUrl}
            className="text-pen underline decoration-hairline underline-offset-2 hover:decoration-pen"
          >
            {RELEASE.tag} on GitHub
          </a>
        </p>
        <p className="mt-3 text-sm leading-relaxed text-body">
          The first release. It watches Claude Code and Codex and tells you when they need you.
        </p>

        <h3 className="mt-6 text-sm font-semibold text-ink">In this release</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-body">
          {RELEASED.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h3 className="mt-6 text-sm font-semibold text-ink">Not in this release</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-body">
          {NOT_YET.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <p className="mt-5 text-sm leading-relaxed text-body">
          <Link
            href="/download"
            className="text-pen underline decoration-hairline underline-offset-2 hover:decoration-pen"
          >
            Download {RELEASE.version}
          </Link>{" "}
          for Windows, or read what the app does and does not report yet in{" "}
          <Link
            href="/features"
            className="text-pen underline decoration-hairline underline-offset-2 hover:decoration-pen"
          >
            features
          </Link>
          .
        </p>
      </article>

      <article className="mt-12 max-w-2xl border-l-2 border-hairline pl-5">
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          Website replaces the old skyboy.in
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-body">
          skyboy.in is now the home of the Skyboy desktop notifier. The earlier directory of AI
          skills is no longer part of this site.
        </p>
        <p className="mt-2 font-mono text-xs text-mute">2026-11-16</p>
      </article>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Roadmap</h2>
        <ol className="mt-6 max-w-2xl space-y-8">
          {ROADMAP.map((phase) => (
            <li key={phase.version} className="border-t border-hairline pt-5">
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-pen">
                {phase.version}
              </p>
              <h3 className="mt-2 text-lg font-semibold text-ink">{phase.title}</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-body">
                {phase.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>
    </PageShell>
  );
}
