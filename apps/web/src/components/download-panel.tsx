import {
  AVAILABLE_INSTALLERS,
  HAS_MACOS_BUILD,
  RELEASE,
  formatBytes,
  formatReleaseDate,
} from "@/data/release";
import { DownloadButton } from "./download-button";
import { WaitlistForm } from "./waitlist-form";

/**
 * The download page's body.
 *
 * A server component on purpose. The installer list is the one thing on this
 * page a visitor must be able to read, and it is rendered from
 * `@/data/release` at build time: plain anchors, no state, no effect. If
 * JavaScript never runs - or fails - the file names, sizes, checksums and links
 * are all still there.
 *
 * The only client-side behaviour on the page is the download button's platform
 * detection and the waitlist form, both of which are progressive enhancements
 * over a working link and a working form.
 */

const PLATFORMS = [
  {
    name: "Windows 10/11",
    status: "Available",
    detail: "One x64 installer.",
  },
  {
    name: "macOS",
    status: HAS_MACOS_BUILD ? "Available" : "Not yet",
    detail: HAS_MACOS_BUILD
      ? "Separate builds for Apple silicon and Intel."
      : "No macOS build in this release. The waitlist below covers it.",
  },
  {
    name: "Linux",
    status: "After this release",
    detail: "Not started. The waitlist below covers it.",
  },
];

export function DownloadPanel() {
  return (
    <>
      {/* ---------------------------------------------------------------- */}
      {/* The release itself                                                */}
      {/* ---------------------------------------------------------------- */}
      <section className="sk-card mt-10 p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-mute">
                Current release
              </p>
              <span className="sk-badge">Early release</span>
            </div>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-ink">{RELEASE.version}</p>
            <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-mute">
                  Released
                </dt>
                <dd className="mt-1 text-ink">{formatReleaseDate(RELEASE.publishedAt)}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-mute">
                  Installers
                </dt>
                <dd className="mt-1 text-ink">
                  {AVAILABLE_INSTALLERS.length === 1
                    ? "Windows only"
                    : `${AVAILABLE_INSTALLERS.length} files`}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-mute">
                  Licence
                </dt>
                <dd className="mt-1 text-ink">MIT, source on GitHub</dd>
              </div>
            </dl>
          </div>
          <DownloadButton />
        </div>

        <p className="mt-6 border-t border-hairline pt-5 text-sm leading-relaxed text-body">
          This is the first release, and it is unsigned: there is no code-signing certificate yet,
          so both Windows and macOS will warn you before they run it.{" "}
          <a
            href={RELEASE.notesUrl}
            className="text-pen underline decoration-hairline underline-offset-2 hover:decoration-pen"
          >
            Release notes for {RELEASE.tag}
          </a>
          .
        </p>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* The files                                                         */}
      {/* ---------------------------------------------------------------- */}
      <section id="files" className="mt-12 scroll-mt-24">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Files</h2>
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-body">
          Every installer in this release, with the size and the SHA-256 that GitHub reports for it.
          The download goes straight to GitHub Releases.
        </p>

        <ul className="mt-6 divide-y divide-hairline border-y border-hairline">
          {AVAILABLE_INSTALLERS.map(({ key, installer }) => (
            <li key={key} className="py-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="sk-badge">
                      {key === "windows-x64"
                        ? "Windows x64"
                        : key === "macos-arm64"
                          ? "macOS Apple silicon"
                          : "macOS Intel"}
                    </span>
                    <span className="text-sm font-medium break-all text-ink">{installer.file}</span>
                  </p>
                  <p className="mt-2 font-mono text-xs text-mute">
                    {formatBytes(installer.size)} · {installer.size.toLocaleString("en-GB")} bytes
                  </p>
                </div>
                <a
                  href={installer.url}
                  className="rounded-sm bg-pen px-4 py-2 font-mono text-xs uppercase tracking-[0.1em] text-white transition-colors hover:bg-pen-deep"
                >
                  Download
                </a>
              </div>

              <div className="mt-3">
                <p className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-mute">
                  SHA-256
                </p>
                <pre className="md-code">
                  <code className="break-all">{installer.sha256}</code>
                </pre>
              </div>
            </li>
          ))}
        </ul>

        {RELEASE.checksumsUrl ? (
          <p className="mt-4 text-sm leading-relaxed text-body">
            The same values are published as a{" "}
            <a
              href={RELEASE.checksumsUrl}
              className="text-pen underline decoration-hairline underline-offset-2 hover:decoration-pen"
            >
              SHA256SUMS file
            </a>{" "}
            on the release.
          </p>
        ) : null}
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* macOS                                                             */}
      {/* ---------------------------------------------------------------- */}
      <section id="macos" className="mt-12 scroll-mt-24">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">macOS</h2>

        {HAS_MACOS_BUILD ? (
          <>
            <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-body">
              Two builds, and you need the one that matches your Mac.
            </p>
            <div className="sk-card mt-5 p-5">
              <h3 className="font-semibold text-ink">Which one do I have?</h3>
              <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-body">
                Open the Apple menu and choose <strong>About This Mac</strong>. If the line reads{" "}
                <strong>Chip: Apple M…</strong> you have Apple silicon. If it reads{" "}
                <strong>Processor: Intel</strong> you have an Intel Mac.
              </p>
            </div>
          </>
        ) : (
          <div className="sk-card mt-5 p-5">
            <p className="font-medium text-ink">The macOS build is not available yet.</p>
            <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-body">
              {RELEASE.tag} ships a Windows installer only. The macOS build needs code signing to be
              set up before it is worth publishing, and that is not done. There is no Apple silicon
              or Intel download to offer and nothing to work around.
            </p>
            <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-body">
              The waitlist below sends one note when a macOS build exists. If you would rather not
              wait, the{" "}
              <a
                href={RELEASE.notesUrl}
                className="text-pen underline decoration-hairline underline-offset-2 hover:decoration-pen"
              >
                source builds on macOS
              </a>{" "}
              with a Rust toolchain, which is what the instructions in the repository cover.
            </p>
          </div>
        )}
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Verification                                                      */}
      {/* ---------------------------------------------------------------- */}
      <section id="verify" className="mt-12 scroll-mt-24">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Verify your download</h2>
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-body">
          An unsigned download is a download you should check. Compare the hash of the file you
          saved against the one listed above; if they differ, do not run it.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.1em] text-ink">
              Windows (PowerShell)
            </p>
            <pre className="md-code">
              <code>{`Get-FileHash .\\${RELEASE.installers["windows-x64"]?.file ?? "<file>"} -Algorithm SHA256`}</code>
            </pre>
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.1em] text-ink">macOS</p>
            <pre className="md-code">
              <code>shasum -a 256 ~/Downloads/&lt;file&gt;</code>
            </pre>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Unsigned install help                                             */}
      {/* ---------------------------------------------------------------- */}
      <section id="install" className="mt-12 scroll-mt-24">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">
          Installing an unsigned build
        </h2>
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-body">
          Skyboy is open source under the MIT licence and these installers are not signed, because
          the certificates are not in place yet. Your computer is right to be suspicious of that,
          and the warnings are real: they mean nobody has vouched for this binary. You have three
          ways to satisfy yourself — check the SHA-256 above, read the source, or build it yourself.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <article className="sk-card p-5">
            <h3 className="font-semibold text-ink">Windows</h3>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-body">
              <li>Run the installer. Windows shows “Windows protected your PC”.</li>
              <li>
                Choose <strong>More info</strong>.
              </li>
              <li>
                Choose <strong>Run anyway</strong>.
              </li>
            </ol>
            <p className="mt-3 text-sm leading-relaxed text-body">
              That is the whole of it. SmartScreen keeps warning about unsigned software until it is
              signed, so you will see this every time.
            </p>
          </article>

          {HAS_MACOS_BUILD ? (
            <article className="sk-card p-5">
              <h3 className="font-semibold text-ink">macOS</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-body">
                <li>Drag Skyboy to Applications, then try to open it once.</li>
                <li>
                  macOS refuses. Either right-click the app and choose <strong>Open</strong>, then{" "}
                  <strong>Open</strong> again, or open System Settings, then Privacy &amp; Security,
                  and choose <strong>Open Anyway</strong> next to the message about Skyboy.
                </li>
                <li>After that, double-clicking works normally.</li>
              </ol>
            </article>
          ) : (
            <article className="sk-card p-5">
              <h3 className="font-semibold text-ink">macOS</h3>
              <p className="mt-3 text-sm leading-relaxed text-body">
                Nothing to install yet. When there is a macOS build, this section will carry the
                Gatekeeper steps that go with it.
              </p>
            </article>
          )}
        </div>

        <p className="mt-5 max-w-[62ch] text-sm leading-relaxed text-body">
          Do not turn off SmartScreen, Gatekeeper or any other protection to install anything. If a
          download needs that, it is the wrong download.
        </p>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Platform support                                                  */}
      {/* ---------------------------------------------------------------- */}
      <section className="mt-12">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">What runs it</h2>
        <ul className="mt-5 divide-y divide-hairline border-y border-hairline">
          {PLATFORMS.map((platform) => (
            <li
              key={platform.name}
              className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-sm"
            >
              <span className="font-medium text-ink">{platform.name}</span>
              <span className="text-body">{platform.detail}</span>
              <span className="font-mono text-xs uppercase tracking-[0.1em] text-mute">
                {platform.status}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Waitlist                                                          */}
      {/* ---------------------------------------------------------------- */}
      <section id="waitlist" className="mt-14 max-w-xl scroll-mt-24">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">
          Linux, macOS, and release notes
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-body">
          {RELEASE.tag} is Windows only. Tell us which system you need and we will send one note
          when there is a build for it, and when a new version is out. The website does not store
          the submission; it opens an email.
        </p>
        <div className="mt-6">
          <WaitlistForm />
        </div>
      </section>
    </>
  );
}
