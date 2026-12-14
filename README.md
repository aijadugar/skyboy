# Skyboy

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-0.1.0-blue.svg)](https://github.com/aijadugar/skyboy/releases/tag/v0.1.0)
[![Platform](https://img.shields.io/badge/platform-Windows%2010%2F11-lightgrey.svg)](https://github.com/aijadugar/skyboy/releases/tag/v0.1.0)

Skyboy is a desktop notifier for AI coding agents, starting with **Claude Code** and **Codex**. It alerts you the way you choose when a task finishes or the agent needs you. It can then send the next prompt from a queue you wrote, so long jobs keep moving without you sitting at the screen.

## Quick start

### Desktop app (Windows)

1. Download the installer from the [GitHub Releases](https://github.com/aijadugar/skyboy/releases/tag/v0.1.0) page.
2. Run the installer (you may need to allow unsigned apps via Windows SmartScreen).
3. After installation, launch **Skyboy**.
4. Install the appropriate hook in your agent configuration (see [docs/hooks.md](docs/hooks.md)).
5. Run the agent; Skyboy will surface notifications.

### Website

```bash
npm install
npm run dev
```

The Next.js app lives in `apps/web` and runs at `http://localhost:3000`.

## Roadmap

| Goal | Target | Status |
|------|--------|--------|
| macOS release | Q4 2025 | Pending code‑signing setup |
| Linux release | Q1 2026 | Planning |
| Phone‑push (ntfy) | Q1 2026 | Design & implementation |
| Prompt‑queue enhancements (pause/step limits) | Q2 2026 | Backlog |
| Open‑source mobile companion app | 2027 | Concept phase |



Skyboy is a desktop notifier for AI coding agents, starting with **Claude Code** and **Codex**. It alerts you the way you choose when a task finishes or the agent needs you. It can then send the next prompt from a queue you wrote, so long jobs keep moving without you sitting at the screen.

Website: **https://skyboy.in**

The desktop app is in this repository and **0.1.0 is released for Windows only**.
It lives in `apps/desktop` — a Tauri app with a Rust core and a React interface —
next to `apps/hook`, the small helper an agent's configuration runs. macOS is not
available yet: the build needs code signing in place first. Linux comes after.

The installers are **unsigned**, so Windows SmartScreen warns before the app runs.
That is expected until certificates exist; the download page explains how to check
the SHA-256 instead. The download button on the site points at GitHub Releases.

How Claude Code and Codex expose events is documented, with links and dates, in
[docs/hooks.md](docs/hooks.md). Re-check it against the agents' current
documentation before trusting it: both change, and the field names are the part
that fails silently.

The earlier site at this address was a directory of AI skills. That product is
not Skyboy the notifier, and it is not part of this website.

## Design rules

- **Desktop app only.** Install, open, done. No command line for the user and no browser extension.
- **Local first.** Prompts, code, and agent output stay on your machine unless you turn on phone push.
- **Safe by default.** Automatic prompts are limited, stoppable, and logged.

## Website

The site is marketing and download only. The app runs on the user's computer.

| Page         | Purpose                                                                           |
| ------------ | --------------------------------------------------------------------------------- |
| Home         | What Skyboy does, the download button, a short demo, supported agents             |
| Features     | Alert styles, prompt queue, dashboard, safety controls                            |
| How it works | The hook-based flow in plain language                                             |
| Sounds       | A gallery where visitors can preview the built-in sounds                          |
| Download     | One control per operating system, with version and checksum once a release exists |
| Docs         | Setup for Claude Code and Codex, phone push, troubleshooting                      |
| Changelog    | Release history                                                                   |
| Privacy      | What stays on the computer and what phone push sends                              |
| FAQ          | Short answers                                                                     |
| Contact      | Support and feedback                                                              |

The download button links straight to the installer on GitHub Releases for the
visitor's platform, and to the download page for everyone else. The site keeps no
copy of the installers. Forms ask only for the fields they need, say why, and link
to the privacy page. They open an email to contact@skyboy.in. The site does not
store the submission.
Contact: contact@skyboy.in

## What the app will do

Notify on task finished, needs permission, needs input, and error. Alert with a custom sound, a repeating ring, a desktop notification, and optional phone push. A prompt queue sends the next step you wrote, with pause points and step and time limits. The window lists sessions, and a local log records alerts and automatic prompts.

### What each agent can actually report

The two agents are not symmetrical, and the app says so rather than implying
otherwise. This table is generated from the same table the interface renders, in
`apps/desktop/core/src/capabilities.rs`, so the README and the app cannot drift
apart.

| Signal           | Claude Code | Codex   |
| ---------------- | ----------- | ------- |
| Task finished    | Yes         | Yes     |
| Needs permission | Yes         | Not yet |
| Needs input      | Yes         | No      |
| Error            | Yes         | No      |

Claude Code reports all four. Codex reports one: it has no hook or notification
for an approval prompt, a waiting question, or a failed turn. (It _can_ report an
approval prompt through its newer hooks system, but those hooks must be approved
by hand inside Codex first; that is planned as an opt-in, not built.)

So: **Codex alerts you when a turn finishes, and that is all it can do today.**

Phone push is off by default. The first path is ntfy with a long random topic. A
Skyboy mobile app is planned.

Platforms for the first release: Windows 10/11 and macOS. Linux comes after.

## Run the website

```bash
npm install
npm run dev
```

The Next.js app lives in `apps/web`.

## Working Guidelines

How a change gets merged here.

- **Pull request titles follow [Conventional Commits](https://www.conventionalcommits.org/), with no tool prefix.** Write `fix(web): stop the download button wrapping`, not `[Claude] fix: ...` or `Update file`. CI checks the title and fails the pull request if it does not match.
- **Open pull requests ready for review.** Drafts are fine for work in progress, but a draft is not reviewed and not merged; mark it ready when it is.
- **Every pull request must pass the required `all-checks-pass` status check.** That is the only status check branch protection requires. It aggregates every other job, so a failure anywhere shows up there.

Run the checks locally before pushing:

| Check     | Command                                      | Notes                                                                                                                                                                                                                     |
| --------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build     | `npm run build`                              | Runs `next build`, which type-checks as part of the build.                                                                                                                                                                |
| Typecheck | `npx tsc --noEmit -p apps/web/tsconfig.json` | Faster than a full build when you only want types.                                                                                                                                                                        |
| Format    | `npm run format:check`                       | `npm run format` rewrites the files.                                                                                                                                                                                      |
| Lint      | `npm run lint`                               | **Currently broken.** It runs `next lint`, which Next.js 16 removed, and there is no ESLint config yet. It fails on a clean checkout. ESLint is a separate follow-up; do not treat a lint failure as your change's fault. |

The desktop app has its own checks. None of them need the website:

| Check           | Command                                                                         | Notes                                                                                     |
| --------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Rust formatting | `cargo fmt --all --check`                                                       | `cargo fmt --all` rewrites.                                                               |
| Rust lints      | `cargo clippy --workspace --all-targets -- -D warnings`                         | Warnings are errors in CI.                                                                |
| Rust tests      | `cargo test --workspace`                                                        | Includes the sample-payload corpus.                                                       |
| Interface tests | `npm --workspace @skyboy/desktop run test`                                      | Vitest. Logic, not markup.                                                                |
| Hook end to end | `cargo build --release -p skyboy-hook` then `node scripts/e2e/hook-to-core.mjs` | Feeds every sample payload through the real binary into a real named pipe or Unix socket. |
| Hook latency    | `node scripts/measure.mjs`                                                      | Percentiles, with a process-creation baseline so the number means something.              |
| CI recorder     | `node --test .github/scripts/ci-record.test.mjs`                                | The gate rules behind `all-checks-pass`.                                                  |

These need a Rust toolchain and, on Windows, the Visual Studio C++ build tools.
The website does not.

`scripts/e2e/hook-to-core.mjs` and the Rust tests read the same corpus,
`packages/protocol/samples/manifest.json`, so an expectation cannot be right in
one and wrong in the other.

Formatting is Prettier, configured in `.prettierrc.json` to match the code that was
already here: double quotes, semicolons, 100 columns. There is also an optional
pre-commit hook that checks only the files you are committing:

```bash
git config core.hooksPath .githooks
```

It is opt-in, and it skips itself with a message if `npm ci` has not been run. Once
installed, `git commit --no-verify` bypasses it for one commit.

## License

[MIT](LICENSE).
