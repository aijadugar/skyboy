#!/usr/bin/env node
/**
 * Regenerates `apps/web/src/data/release.ts` from a published GitHub release.
 *
 * ## Why this exists
 *
 * The download page shows a file name, a byte size and a SHA-256 for each
 * installer. Those have to be the real ones. Typing them by hand once is fine;
 * doing it every release is how a site ends up publishing a checksum that
 * belongs to the previous build, and a checksum that is wrong is worse than no
 * checksum at all, because it teaches people to ignore them.
 *
 * So this reads them from the release, and:
 *
 *   - **Refuses a draft.** A draft can be edited or deleted, and its assets can
 *     be replaced, so a site built from one would publish links that may vanish.
 *   - **Takes the digest GitHub reports** for each asset, rather than
 *     downloading gigabytes and hashing them here. If GitHub has no digest for
 *     an asset, this fails rather than inventing one - see `digestFor`.
 *   - **Fails on a missing installer** instead of quietly writing `null` for
 *     something that should be there. Windows is required; the macOS entries
 *     are allowed to be absent, because a release with no macOS build is a real
 *     state the site describes rather than hides.
 *   - **Never guesses a file name.** Everything comes from the release.
 *
 * ## Usage
 *
 *   node scripts/release-manifest.mjs v0.1.0
 *   node scripts/release-manifest.mjs v0.1.0 --check-urls
 *   node scripts/release-manifest.mjs v0.1.0 --repo owner/name --print
 *
 * `--check-urls` sends a request to every installer URL and fails if one does
 * not resolve, which catches the mistake this script is most likely to make:
 * writing a URL that looks right and is not there.
 *
 * Needs `gh`, authenticated. Read-only: no `--write` of anything but the one
 * TypeScript file.
 */

import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, "..");
const OUTPUT = resolve(REPO_ROOT, "apps", "web", "src", "data", "release.ts");

const argv = process.argv.slice(2);
const flags = new Set(argv.filter((a) => a.startsWith("--")));
const positional = argv.filter((a) => !a.startsWith("--"));

const tag = positional[0];
if (!tag) {
  fail(
    "usage: node scripts/release-manifest.mjs <tag> [--check-urls] [--repo owner/name] [--print]",
  );
}

const repoIndex = argv.indexOf("--repo");
const repo =
  repoIndex === -1
    ? gh(["repo", "view", "--json", "nameWithOwner", "--jq", ".nameWithOwner"]).trim()
    : argv[repoIndex + 1];

if (!repo || !repo.includes("/")) {
  fail(`could not determine the repository (got ${JSON.stringify(repo)})`);
}

/** Run `gh` and return stdout, or exit with its error. */
function gh(args, { allowFailure = false } = {}) {
  try {
    return execFileSync("gh", args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 32 * 1024 * 1024,
    });
  } catch (error) {
    if (allowFailure) return null;
    const stderr = error.stderr ? String(error.stderr).trim() : "";
    fail(`gh ${args.join(" ")} failed${stderr ? `: ${stderr}` : ""}`);
  }
}

function fail(message) {
  process.stderr.write(`release-manifest: ${message}\n`);
  process.exit(1);
}

/**
 * The SHA-256 GitHub reports for an asset.
 *
 * `gh release view --json assets` does not include the digest, even though the
 * REST API returns it, so each asset is fetched individually. If the field is
 * absent this stops: a missing digest means GitHub did not compute one for this
 * asset, and the alternatives - computing it locally, or leaving the checksum
 * out while the page still renders a row for it - are both worse than failing
 * here where someone will see it.
 */
function digestFor(asset) {
  const path = asset.apiUrl.replace("https://api.github.com/", "");
  const raw = gh(["api", path, "--jq", ".digest"]);
  const digest = raw.trim();
  if (!digest || digest === "null") {
    fail(
      `GitHub reports no digest for ${asset.name}. It cannot be invented; re-upload the asset or publish one with a digest.`,
    );
  }
  const match = /^sha256:([0-9a-f]{64})$/.exec(digest);
  if (!match) {
    fail(`GitHub reported an unexpected digest format for ${asset.name}: ${digest}`);
  }
  return match[1];
}

// ---------------------------------------------------------------------------
// Read the release
// ---------------------------------------------------------------------------

const release = JSON.parse(
  gh(["release", "view", tag, "--repo", repo, "--json", "isDraft,publishedAt,url,tagName,assets"]),
);

if (release.isDraft) {
  fail(
    `${tag} is still a draft. Publish it first: a draft can be edited or deleted, and the site should not link to it.`,
  );
}
if (!release.publishedAt) {
  fail(`${tag} has no publishedAt date.`);
}

const assets = release.assets ?? [];
process.stdout.write(`release:  ${repo} ${release.tagName}\n`);
process.stdout.write(`assets:   ${assets.length}\n`);

// GitHub attaches "Source code (zip)" and "Source code (tar.gz)" to every
// release. They are not installers, and matching one would put a source archive
// behind a "Download for Windows" button.
const SOURCE_ARCHIVE = /^v?\d+\.\d+\.\d+\.(zip|tar\.gz)$/i;

/**
 * Which installer a file name is, or null.
 *
 * The order matters: an Apple silicon dmg ends in `64.dmg` too, so it is
 * checked before the Intel pattern rather than relying on the patterns being
 * disjoint.
 */
function classify(name) {
  if (SOURCE_ARCHIVE.test(name)) return null;
  if (/-setup\.exe$/i.test(name) || /_x64-setup\.exe$/i.test(name)) return "windows-x64";
  if (/(aarch64|arm64)\.dmg$/i.test(name)) return "macos-arm64";
  if (/(x64|x86_64)\.dmg$/i.test(name)) return "macos-x64";
  return null;
}

const found = {};
let checksumsUrl = null;

for (const asset of assets) {
  if (/^SHA256SUMS(\.txt)?$/i.test(asset.name)) {
    checksumsUrl = asset.url;
    continue;
  }
  const key = classify(asset.name);
  if (!key) {
    process.stdout.write(`ignored:  ${asset.name} (not an installer)\n`);
    continue;
  }
  if (found[key]) {
    fail(`two assets look like ${key}: ${found[key].file} and ${asset.name}`);
  }
  found[key] = {
    file: asset.name,
    url: asset.url,
    size: asset.size,
    sha256: digestFor(asset),
  };
  process.stdout.write(`found:    ${key} -> ${asset.name} (${asset.size} bytes)\n`);
}

if (!found["windows-x64"]) {
  const names = assets.map((a) => a.name).join(", ") || "(none)";
  fail(
    `no Windows installer in ${tag}. Expected a file ending in -setup.exe. Assets present: ${names}`,
  );
}

for (const key of ["macos-arm64", "macos-x64"]) {
  if (!found[key]) {
    process.stdout.write(`absent:   ${key} (the site will say this build is not available)\n`);
  }
}

// ---------------------------------------------------------------------------
// Check the URLs resolve
// ---------------------------------------------------------------------------

if (flags.has("--check-urls")) {
  for (const [key, installer] of Object.entries(found)) {
    // `fetch` follows the redirect to the CDN, so this reports whether the
    // download actually works rather than merely whether GitHub accepted the
    // request. HEAD is used because the bodies are tens of megabytes.
    let response;
    try {
      response = await fetch(installer.url, { method: "HEAD", redirect: "follow" });
    } catch (error) {
      fail(`${key} could not be reached: ${error.message}`);
    }
    if (!response.ok) {
      fail(`${key} answered ${response.status} ${response.statusText} for ${installer.url}`);
    }
    const length = response.headers.get("content-length");
    if (length && Number(length) !== installer.size) {
      fail(
        `${key} reports ${length} bytes over HTTP but ${installer.size} in the release. GitHub may still be propagating the asset; re-run in a moment, and investigate if it persists.`,
      );
    }
    process.stdout.write(`url ok:   ${key} -> ${response.status}\n`);
  }
}

// ---------------------------------------------------------------------------
// Write the data file
// ---------------------------------------------------------------------------

const version = release.tagName.replace(/^v/, "");
const publishedDate = release.publishedAt.slice(0, 10);

/**
 * One line of the `installers` object, comma included.
 *
 * Emitting the comma here rather than relying on the joins is deliberate: a
 * first version returned `null` with no trailing comma for an absent installer,
 * which produced `"macos-arm64": null` followed by the next key on the next
 * line and a file that would not parse. The generator has to be right about
 * this because the absent case is the one the next release is most likely to
 * hit.
 */
function installerEntry(key, installer) {
  if (!installer) {
    return `    ${JSON.stringify(key)}: null,`;
  }
  return [
    `    ${JSON.stringify(key)}: {`,
    `      file: ${JSON.stringify(installer.file)},`,
    `      url: ${JSON.stringify(installer.url)},`,
    `      size: ${installer.size},`,
    `      sha256: ${JSON.stringify(installer.sha256)},`,
    "    },",
  ].join("\n");
}

const contents = `/**
 * The released version of the desktop app, and where its installers live.
 *
 * Everything on the site that names a version, a file, a size or a checksum
 * reads from here. Nothing else hard-codes a release detail: when a new version
 * ships, this file is regenerated and nothing else changes.
 *
 * Regenerate it from a published release with:
 *
 *   node scripts/release-manifest.mjs ${release.tagName}
 *
 * The script refuses a draft release, takes the SHA-256 from GitHub's own
 * per-asset digest rather than recomputing it, and fails if an expected
 * installer is missing. Editing this file by hand defeats all three, so don't.
 *
 * Installers point straight at the GitHub release asset. There is no redirect
 * through our own server and nothing tracks the download.
 */

export interface Installer {
  /** The asset's file name, exactly as GitHub has it. */
  file: string;
  /** The asset's download URL. */
  url: string;
  /** Size in bytes, as GitHub reports it. */
  size: number;
  /** Lowercase hex SHA-256, from GitHub's own asset digest. */
  sha256: string;
}

export type InstallerKey = "windows-x64" | "macos-arm64" | "macos-x64";

export interface Release {
  /** The app's version, without a leading \`v\`. */
  version: string;
  /** The git tag, which is \`v\` plus the version. */
  tag: string;
  /** The date GitHub published it, as \`YYYY-MM-DD\`. */
  publishedAt: string;
  /** The release page, for the full notes. */
  notesUrl: string;
  /**
   * The release's \`SHA256SUMS\` file, or \`null\` when the release has none.
   *
   * The download page shows every checksum itself either way; this is here so
   * that a release which does ship the file can be linked to it.
   */
  checksumsUrl: string | null;
  /**
   * One entry per installer, or \`null\` when that installer is not in the
   * release. \`null\` is a real state, not a placeholder: the download page
   * says a build is not available rather than offering a broken link.
   */
  installers: Record<InstallerKey, Installer | null>;
}

export const RELEASE: Release = {
  version: ${JSON.stringify(version)},
  tag: ${JSON.stringify(release.tagName)},
  publishedAt: ${JSON.stringify(publishedDate)},
  notesUrl: ${JSON.stringify(release.url)},
  checksumsUrl: ${checksumsUrl ? JSON.stringify(checksumsUrl) : "null"},
  installers: {
${installerEntry("windows-x64", found["windows-x64"])}
${installerEntry("macos-arm64", found["macos-arm64"])}
${installerEntry("macos-x64", found["macos-x64"])}
  },
};

/** The installers that exist, in the order the download page lists them. */
export const AVAILABLE_INSTALLERS: ReadonlyArray<{ key: InstallerKey; installer: Installer }> = (
  ["windows-x64", "macos-arm64", "macos-x64"] as const
).flatMap((key) => {
  const installer = RELEASE.installers[key];
  return installer ? [{ key, installer }] : [];
});

/** True when the release has any macOS build. The download page's \`#macos\`
 *  section is either an explanation or a list of two, and this decides which. */
export const HAS_MACOS_BUILD = AVAILABLE_INSTALLERS.some((entry) => entry.key.startsWith("macos-"));

/** Bytes as a person reads them, e.g. \`2.0 MB\`. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return \`\${bytes} B\`;
  const kib = bytes / 1024;
  if (kib < 1024) return \`\${kib.toFixed(0)} KiB\`;
  return \`\${(kib / 1024).toFixed(1)} MB\`;
}

/** \`07 Dec 2026\`, without pulling in a date library or a locale-dependent
 *  formatter - a build-time constant should not change with the server's
 *  locale. */
export function formatReleaseDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const index = Number(month) - 1;
  if (!year || !day || index < 0 || index > 11) return isoDate;
  return \`\${day} \${months[index]} \${year}\`;
}
`;

if (flags.has("--print")) {
  process.stdout.write(contents);
} else {
  writeFileSync(OUTPUT, contents, "utf8");
  process.stdout.write(`\nwrote ${OUTPUT}\n`);
}
