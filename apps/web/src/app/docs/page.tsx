import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, PageShell } from "@/components/page-shell";
import { Planned } from "@/components/planned";
import { RELEASE, formatReleaseDate } from "@/data/release";

export const metadata: Metadata = {
  title: "Docs",
  description: `Set up Skyboy ${RELEASE.version} with Claude Code and Codex, install the unsigned Windows build, and check what each agent reports.`,
};

export default function DocsPage() {
  return (
    <PageShell current="/docs">
      <PageHeader
        eyebrow="Docs"
        title="Setup lives in the app."
        lede={`You will not edit a settings file or run a command. These notes describe what the desktop app does on first launch. ${RELEASE.version} is available for Windows; macOS is not yet.`}
      />

      <section className="mt-12 max-w-3xl" id="install">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Installing it</h2>
        <p className="mt-3 text-sm leading-relaxed text-body">
          {RELEASE.tag} is unsigned, because there is no code-signing certificate yet. Windows will
          warn you. That warning is doing its job — it means nobody has cryptographically vouched
          for the file — so check the download before you run it.
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-body">
          <li>
            Get the installer from the{" "}
            <Link
              href="/download"
              className="text-pen underline decoration-hairline underline-offset-2 hover:decoration-pen"
            >
              download page
            </Link>
            , and compare its SHA-256 with the one listed there.
          </li>
          <li>Run it. Windows shows “Windows protected your PC”.</li>
          <li>
            Choose <strong>More info</strong>, then <strong>Run anyway</strong>.
          </li>
        </ol>
        <p className="mt-4 text-sm leading-relaxed text-body">
          Do not disable SmartScreen, Gatekeeper, or any other protection to install anything. If a
          download needs that, it is the wrong download. Skyboy is MIT licensed; you can read the
          source or build it yourself instead.
        </p>
      </section>

      <section className="mt-12 max-w-3xl" id="first-run">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">First run</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-body">
          <li>Open Skyboy. It sits in the tray, and the window can be closed at any time.</li>
          <li>
            Go to Settings, then Integrations, and click Enable Claude Code, Enable Codex, or both.
          </li>
          <li>Pick an alert style and preview a sound.</li>
          <li>Run a task. Skyboy alerts you when the agent finishes or needs you.</li>
        </ol>
      </section>

      <section className="mt-12 max-w-3xl" id="claude-code">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Claude Code</h2>
        <p className="mt-3 text-sm leading-relaxed text-body">
          Claude Code runs hooks when it needs attention and when a turn finishes. Enable Claude
          Code writes those hooks into the agent settings, and Skyboy copies the config to a backup
          first. The hook calls a small helper installed in your user folder. The helper forwards
          the event to the running Skyboy over a local connection, then exits. You never run it
          yourself.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-body">
          It reports all four moments: task finished, needs permission, needs input, and errors. The
          hook cannot block your agent or change what it is allowed to do — it only observes, and it
          exits successfully on every path, including when the app is not running.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-body">
          Turning it off removes the entries Skyboy added and leaves your own hooks alone. If
          something looks wrong, restore the backup from the same screen.
        </p>
      </section>

      <section className="mt-12 max-w-3xl" id="codex">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Codex</h2>
        <p className="mt-3 text-sm leading-relaxed text-body">
          Codex has a <code className="font-mono text-xs">notify</code> setting that runs a command
          when a turn completes. Enable Codex points that at the same helper, with the same backup
          and the same local connection.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-body">
          <strong className="text-ink">
            That is the only moment Codex reports in {RELEASE.version}:
          </strong>{" "}
          task finished. It has no hook or notification for a permission prompt, a question waiting
          on an answer, or a failed turn, so Skyboy cannot alert on them. Codex&rsquo;s newer hooks
          system could report an approval prompt, but those hooks have to be approved by hand inside
          Codex first; that is planned as an opt-in, not built.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-body">
          Codex may already have a notifier configured. Skyboy keeps that value and puts it back if
          you turn the integration off, rather than overwriting it silently.
        </p>
      </section>

      <section className="mt-12 max-w-3xl" id="macos">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">macOS</h2>
        <p className="mt-3 text-sm leading-relaxed text-body">
          Not available yet. The macOS build needs code signing in place before it is worth
          publishing, so {RELEASE.tag} has no Apple silicon or Intel download. The{" "}
          <Link
            href="/download#waitlist"
            className="text-pen underline decoration-hairline underline-offset-2 hover:decoration-pen"
          >
            waitlist
          </Link>{" "}
          will send one note when there is one.
        </p>
      </section>

      <section className="mt-12 max-w-3xl" id="phone-push">
        <h2 className="flex flex-wrap items-center gap-3 text-2xl font-semibold tracking-tight text-ink">
          Phone push
          <Planned />
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-body">
          Not in {RELEASE.version}. When it arrives it will be off by default, nothing about your
          prompts or code will leave the computer until you turn it on, and the app will show the
          exact text it is going to send.
        </p>
        <div className="mt-5 space-y-4">
          <div className="border-t border-hairline pt-4">
            <h3 className="font-semibold text-ink">ntfy</h3>
            <p className="mt-2 text-sm leading-relaxed text-body">
              The intended first version posts to a topic. Skyboy would generate a long random topic
              name; you would install the free ntfy app, subscribe to that topic, and the phone
              would show the alert. There would be a field for a self-hosted ntfy server.
            </p>
          </div>
          <div className="border-t border-hairline pt-4">
            <h3 className="font-semibold text-ink">Skyboy mobile app</h3>
            <p className="mt-2 text-sm leading-relaxed text-body">
              Further out. A companion app would add push, a reply with the next prompt, and approve
              or deny from the phone. That needs a relay run by Skyboy, with its own privacy rules.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-12 max-w-3xl" id="troubleshooting">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Troubleshooting</h2>
        <ul className="mt-4 space-y-4 text-sm leading-relaxed text-body">
          <li>
            <span className="font-medium text-ink">No alert at all.</span> Check Settings, then
            Integrations, and confirm the agent shows as Enabled. Alerts are paused only if you
            paused them from the tray.
          </li>
          <li>
            <span className="font-medium text-ink">No sound.</span> Use the test button in Alerts.
            Check the sound assigned to that moment, and whether the sound is switched off for that
            agent or that event — a setting for one moment beats a setting for one agent.
          </li>
          <li>
            <span className="font-medium text-ink">Codex only alerts on finished.</span> That is
            expected, not a fault. Codex has no hook for the other three moments.
          </li>
          <li>
            <span className="font-medium text-ink">Agent settings changed.</span> Restore the backup
            Skyboy made before it wrote the hooks, from Settings, then Integrations.
          </li>
          <li>
            <span className="font-medium text-ink">Nothing while you were away from the desk.</span>{" "}
            Alerts need the computer awake. Phone push, for when you leave, is planned.
          </li>
          <li>
            <span className="font-medium text-ink">ChatGPT or Claude in the browser.</span> Those
            sessions have no local hooks. Skyboy covers Claude Code and Codex on your machine.
          </li>
        </ul>
        <p className="mt-6 text-sm leading-relaxed text-body">
          Still stuck? The app writes a log, and Settings, then System, shows you where it is. Send
          it to{" "}
          <a
            href="mailto:contact@skyboy.in"
            className="text-pen underline decoration-hairline underline-offset-2 hover:decoration-pen"
          >
            contact@skyboy.in
          </a>
          . Released {formatReleaseDate(RELEASE.publishedAt)}.
        </p>
      </section>
    </PageShell>
  );
}
