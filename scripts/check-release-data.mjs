#!/usr/bin/env node
/**
 * Checks that the website's release data is internally consistent, and that it
 * agrees with the app it is describing.
 *
 * ## Why this is a CI job and not a comment asking people to be careful
 *
 * `apps/web/src/data/release.ts` is generated from a published GitHub release,
 * but it is a normal source file: anyone can edit it, and nothing stops a
 * version bump from landing in `apps/desktop/package.json` without the website
 * following. The failure that produces is quiet and expensive - the site offers
 * "0.1.0" and links to a file named after 0.1.1, or publishes a checksum that
 * belongs to the previous build. A wrong checksum is worse than no checksum,
 * because it teaches people that checking is pointless.
 *
 * So the invariants are checked mechanically, on every pull request:
 *
 *   - the version matches `apps/desktop/package.json` and `tauri.conf.json`
 *   - the tag is `v` plus that version
 *   - every URL is the release asset URL for that tag, and names the same file
 *     as the entry it belongs to
 *   - every checksum is 64 lowercase hex characters
 *   - every file name contains the version
 *
 * It reads `release.ts` by importing it, which Node does by stripping the
 * types, rather than grepping it. A regex would pass on a file that does not
 * parse.
 *
 * Run with `node scripts/check-release-data.mjs`. Exits non-zero on the first
 * failed invariant, listing all of them.
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, "..");
const RELEASE_DATA = resolve(REPO_ROOT, "apps", "web", "src", "data", "release.ts");

/**
 * Node warns that a `.ts` file being imported has no declared module type. That
 * is true and irrelevant here - it is a data file, imported once - and the
 * warning would otherwise be the most prominent line in the CI log.
 */
process.removeAllListeners("warning");

const problems = [];
const passed = [];

function check(description, ok, detail = "") {
  if (ok) {
    passed.push(description);
  } else {
    problems.push(detail ? `${description} — ${detail}` : description);
  }
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

let RELEASE;
let AVAILABLE_INSTALLERS;
let HAS_MACOS_BUILD;

try {
  ({ RELEASE, AVAILABLE_INSTALLERS, HAS_MACOS_BUILD } = await import(
    pathToFileURL(RELEASE_DATA).href
  ));
} catch (error) {
  process.stderr.write(
    `check-release-data: could not import apps/web/src/data/release.ts: ${error.message}\n`,
  );
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Agreement with the app
// ---------------------------------------------------------------------------

const appPackage = readJson(resolve(REPO_ROOT, "apps", "desktop", "package.json"));
const tauriConfig = readJson(resolve(REPO_ROOT, "apps", "desktop", "core", "tauri.conf.json"));

check(
  `version matches apps/desktop/package.json (${appPackage.version})`,
  RELEASE.version === appPackage.version,
  `release.ts says ${RELEASE.version}`,
);

check(
  `version matches core/tauri.conf.json (${tauriConfig.version})`,
  RELEASE.version === tauriConfig.version,
  `release.ts says ${RELEASE.version}`,
);

check("tag is v + version", RELEASE.tag === `v${RELEASE.version}`, `tag is ${RELEASE.tag}`);

// ---------------------------------------------------------------------------
// Shape of the release itself
// ---------------------------------------------------------------------------

check(
  "publishedAt is a YYYY-MM-DD date",
  /^\d{4}-\d{2}-\d{2}$/.test(RELEASE.publishedAt) &&
    !Number.isNaN(Date.parse(`${RELEASE.publishedAt}T00:00:00Z`)),
  `publishedAt is ${JSON.stringify(RELEASE.publishedAt)}`,
);

// The repository that hosts the installers. Taken from notesUrl, so the two
// cannot disagree about which repository this is.
const notesMatch = /^https:\/\/github\.com\/([^/]+\/[^/]+)\/releases\/tag\/(.+)$/.exec(
  RELEASE.notesUrl,
);

check(
  "notesUrl is a GitHub release page for this tag",
  Boolean(notesMatch) && notesMatch[2] === RELEASE.tag,
  `notesUrl is ${RELEASE.notesUrl}`,
);

const slug = notesMatch ? notesMatch[1] : null;

check(
  "windows-x64 is present",
  RELEASE.installers["windows-x64"] !== null,
  "the download page needs at least one installer to offer",
);

// ---------------------------------------------------------------------------
// Every installer
// ---------------------------------------------------------------------------

for (const [key, installer] of Object.entries(RELEASE.installers)) {
  if (installer === null) {
    passed.push(`${key} is absent, which the site is written to handle`);
    continue;
  }

  const where = `installers["${key}"]`;

  if (slug) {
    const expected = `https://github.com/${slug}/releases/download/${RELEASE.tag}/${installer.file}`;
    check(
      `${key}: url is the release asset URL for this tag`,
      installer.url === expected,
      `got ${installer.url}, expected ${expected}`,
    );
  }

  check(
    `${key}: file name contains the version`,
    installer.file.includes(RELEASE.version),
    `file is ${installer.file}`,
  );

  check(
    `${key}: file name still ends in what the key promises`,
    key === "windows-x64" ? /-setup\.exe$/i.test(installer.file) : /\.dmg$/i.test(installer.file),
    `file is ${installer.file}`,
  );

  check(
    `${key}: sha256 is 64 lowercase hex characters`,
    /^[0-9a-f]{64}$/.test(installer.sha256),
    `got ${JSON.stringify(installer.sha256)}`,
  );

  check(
    `${key}: size is a positive whole number of bytes`,
    Number.isInteger(installer.size) && installer.size > 0,
    `got ${JSON.stringify(installer.size)} for ${where}`,
  );

  check(
    `${key}: the url names the same file as the entry`,
    installer.url.endsWith(`/${installer.file}`),
    `url is ${installer.url}, file is ${installer.file}`,
  );
}

// The two derived exports are what the pages read. If one was hand-edited into
// disagreeing with the record, the page would silently show the wrong thing.
const derivedKeys = AVAILABLE_INSTALLERS.map((entry) => entry.key).sort();
const presentKeys = Object.entries(RELEASE.installers)
  .filter(([, installer]) => installer !== null)
  .map(([key]) => key)
  .sort();

check(
  "AVAILABLE_INSTALLERS matches the entries that exist",
  JSON.stringify(derivedKeys) === JSON.stringify(presentKeys),
  `derived ${derivedKeys.join(", ") || "(none)"}, expected ${presentKeys.join(", ") || "(none)"}`,
);

check(
  "HAS_MACOS_BUILD matches the macOS entries",
  HAS_MACOS_BUILD === presentKeys.some((key) => key.startsWith("macos-")),
  `HAS_MACOS_BUILD is ${HAS_MACOS_BUILD}`,
);

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

if (problems.length === 0) {
  process.stdout.write(
    `release data is consistent: ${RELEASE.tag}, ${presentKeys.length} installer(s), ` +
      `${passed.length} checks passed\n`,
  );
  for (const line of passed) {
    process.stdout.write(`  ok  ${line}\n`);
  }
  process.exit(0);
}

process.stderr.write(`release data has ${problems.length} problem(s):\n`);
for (const problem of problems) {
  // Plain lines only. `ci-record.mjs parse` turns this log into the check's
  // annotations and the pull-request comment, so emitting `::error` here as
  // well would annotate every problem twice.
  process.stderr.write(`  - ${problem}\n`);
}
process.stderr.write(
  "\nRegenerate the file from the published release rather than editing it:\n" +
    `  node scripts/release-manifest.mjs ${RELEASE.tag}\n`,
);
process.exit(1);
