import type { Metadata } from "next";
import { PageHeader, PageShell } from "@/components/page-shell";
import { Planned } from "@/components/planned";
import { RELEASE } from "@/data/release";

export const metadata: Metadata = {
  title: "Features",
  description: `What Skyboy ${RELEASE.version} does: alerts for Claude Code and Codex, sound, ring, desktop notifications, and a session list. The prompt queue and phone push are planned.`,
};

/** The four moments, and which agents report them. */
const EVENTS = [
  [
    "Task finished",
    "The agent completed its turn and is waiting. Claude Code and Codex both report this.",
  ],
  [
    "Needs permission",
    "The agent is blocked on an approval prompt. Claude Code reports this immediately; Codex does not report it at all yet.",
  ],
  ["Needs input", "The agent asked you a question. Claude Code reports this; Codex does not."],
  [
    "Error",
    "A turn that ended in an API or model error, or a tool that failed for a real reason. Claude Code reports both; Codex neither. Stuck detection is planned.",
  ],
];

const ALERTS: Array<[string, string, boolean?]> = [
  [
    "Built-in sounds",
    "Five sounds, with a preview button. A different sound per agent and per moment. Importing your own audio file is planned.",
  ],
  [
    "Ring",
    "Repeats until you stop it, with an interval you set and a maximum duration, so an alert can never ring forever.",
    false,
  ],
  [
    "Desktop notification",
    "A native banner with the agent's name and its last message. Clicking it to focus the right session is planned.",
  ],
  ["Voice announcement", "A short spoken line, such as “Claude Code finished in my-app.”", true],
  ["Phone push", "A push to your phone when you leave the desk. Not in this release.", true],
  ["Webhook", "Post to a URL you provide, so an event can reach Slack or another tool.", true],
  ["Quiet hours", "Mute or downgrade alerts on a schedule. Not in this release.", true],
  [
    "Escalation",
    "Sound, then ring, then phone push if you have not responded after a set number of minutes.",
    true,
  ],
  [
    "Test button",
    "Fires the real alert — the same code path an agent event takes — without involving an agent.",
  ],
];

export default function FeaturesPage() {
  return (
    <PageShell current="/features">
      <PageHeader
        eyebrow="Features"
        title="Alerts now. A queue next."
        lede={`${RELEASE.version} tells you when a coding agent finishes or needs you. The prompt queue, phone push and automatic updates are not in it yet; anything the app does not do today is marked planned.`}
      />

      <section className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">When it notifies you</h2>
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-body">
          Four moments. Claude Code reports all four;{" "}
          <strong className="text-ink">Codex reports only task finished</strong>, because it has no
          hook or notification for the others.
        </p>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {EVENTS.map(([title, body]) => (
            <article key={title} className="rounded-md border border-hairline bg-card p-5">
              <h3 className="font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-body">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Alert styles</h2>
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-body">
          Defaults apply to everything, and each agent and each moment can override them — a setting
          for one moment beats a setting for one agent, which beats the defaults.
        </p>
        <ul className="mt-6 divide-y divide-hairline border-y border-hairline">
          {ALERTS.map(([title, body, planned]) => (
            <li
              key={title}
              className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6"
            >
              <h3 className="flex flex-wrap items-center gap-2 font-medium text-ink">
                {title}
                {planned ? <Planned /> : null}
              </h3>
              <p className="text-sm leading-relaxed text-body">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <article className="rounded-md border border-hairline bg-card p-6">
          <p className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.15em] text-pen">
            Prompt queue
            <Planned />
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink">Keep working</h2>
          <p className="mt-4 text-sm leading-relaxed text-body">
            Not in this release. This is what it will do when it lands:
          </p>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-body">
            <li>An ordered list of prompts for a project or session.</li>
            <li>When a step ends, the next prompt is sent automatically.</li>
            <li>Mark a step “ask me first.” The queue stops and notifies you.</li>
            <li>
              Every queue has a maximum number of steps, a maximum run time, and an off switch that
              stays visible.
            </li>
            <li>
              Later still: run the next step only if a check passes, reusable templates, and a pause
              when the agent hits a usage limit.
            </li>
          </ul>
        </article>
        <article className="rounded-md border border-hairline bg-card p-6">
          <p className="font-mono text-xs uppercase tracking-[0.15em] text-pen">In this release</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink">
            Sessions, history, safety
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-body">
            <li>
              The main window lists each session: project, agent, the last thing that happened, and
              how long ago.
            </li>
            <li>
              Every event is stored locally, with an audit log of what Skyboy changed and when.
            </li>
            <li>
              One switch pauses every alert. Closing the window leaves the tray icon running, so
              alerts keep arriving.
            </li>
            <li>
              Skyboy only observes. It never approves, denies, or changes what an agent may do, and
              it exits on every path without blocking one.
            </li>
            <li>
              Planned: approve or deny a permission request from your phone, and an optional git
              checkpoint before each queued step.
            </li>
          </ul>
        </article>
      </section>
    </PageShell>
  );
}
