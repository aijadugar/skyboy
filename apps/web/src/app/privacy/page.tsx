import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What Skyboy keeps on your computer, what it sends nowhere, and which fields the website forms collect.",
};

export default function PrivacyPage() {
  return (
    <PageShell current="/privacy">
      <PageHeader
        eyebrow="Privacy"
        title="Local unless you send it."
        lede="Skyboy needs no account. The website collects only the fields on its forms, and those forms open an email instead of storing a copy here."
      />

      <div className="mt-12 max-w-3xl space-y-10 text-sm leading-relaxed text-body">
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-ink">On your computer</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>
              Events, alerts and the history are stored only on your machine, in a local database
              next to the app&rsquo;s settings.
            </li>
            <li>
              The app makes no network calls of its own. The helper it installs talks to the app
              over a local connection and does nothing else.
            </li>
            <li>
              Skyboy only observes your agents. It cannot approve, deny, or change what an agent is
              allowed to do.
            </li>
            <li>
              Editing an agent&rsquo;s configuration is reversible: the file is copied to a backup
              first, and turning the integration off removes only Skyboy&rsquo;s own entries.{" "}
              <Link
                href="/docs#codex"
                className="text-pen underline decoration-hairline underline-offset-2 hover:decoration-pen"
              >
                Docs
              </Link>
              .
            </li>
            <li>
              There is no telemetry, and there is no opt-in for any. A prompt queue, which would run
              prompts you wrote, is planned for the next release; when it lands, this list will say
              how it is bounded.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-ink">Phone push</h2>
          <p className="mt-4">
            Not in this release, so nothing leaves your computer today. When it arrives it will be
            off by default, it will send only what you enable, and the app will show you that text
            before it goes out. You will be able to limit the message to “Task finished,” with no
            code and no prompt.
          </p>
          <p className="mt-3">
            The intended first delivery path is an ntfy topic with a long random name, or a
            self-hosted ntfy server you enter. A Skyboy mobile app, which would use a relay, is
            further out.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-ink">This website</h2>
          <p className="mt-4">
            The site is a marketing and download page. The app does not run here. Forms do not post
            into a database on skyboy.in. Submit opens your email app with a message to{" "}
            <a
              href="mailto:contact@skyboy.in"
              className="text-pen underline decoration-hairline underline-offset-2"
            >
              contact@skyboy.in
            </a>
            . Each form says why its fields are collected.
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>
              <Link
                href="/download#waitlist"
                className="text-ink underline decoration-hairline underline-offset-2"
              >
                Waitlist
              </Link>
              : email, operating system, agents you use, and an optional note. macOS also asks Intel
              or Apple silicon so the later installer matches the machine.
            </li>
            <li>
              <Link
                href="/contact"
                className="text-ink underline decoration-hairline underline-offset-2"
              >
                Contact
              </Link>
              : name, email, subject (support, feedback, or partnership), and a message.
            </li>
            <li>
              <Link
                href="/contact#feature-request"
                className="text-ink underline decoration-hairline underline-offset-2"
              >
                Feature request
              </Link>
              : an optional email, which agent, and what you want the app to do.
            </li>
          </ul>
          <p className="mt-4">
            The site does not run a visitor analytics script. Pages you open are still visible to
            the host that serves skyboy.in, the same way any website request is.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-ink">Agent configuration</h2>
          <p className="mt-4">
            Enabling Claude Code or Codex changes that agent’s settings so it can notify Skyboy. The
            app backs up the file first and can restore it. Those files stay on your computer.
          </p>
        </section>
      </div>
    </PageShell>
  );
}
