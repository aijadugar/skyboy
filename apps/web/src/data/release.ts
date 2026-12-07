/**
 * The released version of the desktop app, and where its installers live.
 *
 * Everything on the site that names a version, a file, a size or a checksum
 * reads from here. Nothing else hard-codes a release detail: when a new version
 * ships, this file is regenerated and nothing else changes.
 *
 * Regenerate it from a published release with:
 *
 *   node scripts/release-manifest.mjs v0.1.0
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
  /** The app's version, without a leading `v`. */
  version: string;
  /** The git tag, which is `v` plus the version. */
  tag: string;
  /** The date GitHub published it, as `YYYY-MM-DD`. */
  publishedAt: string;
  /** The release page, for the full notes. */
  notesUrl: string;
  /**
   * The release's `SHA256SUMS` file, or `null` when the release has none.
   *
   * The download page shows every checksum itself either way; this is here so
   * that a release which does ship the file can be linked to it.
   */
  checksumsUrl: string | null;
  /**
   * One entry per installer, or `null` when that installer is not in the
   * release. `null` is a real state, not a placeholder: the download page
   * says a build is not available rather than offering a broken link.
   */
  installers: Record<InstallerKey, Installer | null>;
}

export const RELEASE: Release = {
  version: "0.1.0",
  tag: "v0.1.0",
  publishedAt: "2026-12-07",
  notesUrl: "https://github.com/aijadugar/skyboy/releases/tag/v0.1.0",
  checksumsUrl: null,
  installers: {
    "windows-x64": {
      file: "skyboy-0.1.0_x64-setup.exe",
      url: "https://github.com/aijadugar/skyboy/releases/download/v0.1.0/skyboy-0.1.0_x64-setup.exe",
      size: 2110282,
      sha256: "bf3fa8fd3d2c6be8f34bc9509ea452a1e0a94bdae13b714a667f7162f6e26849",
    },
    "macos-arm64": null,
    "macos-x64": null,
  },
};

/** The installers that exist, in the order the download page lists them. */
export const AVAILABLE_INSTALLERS: ReadonlyArray<{ key: InstallerKey; installer: Installer }> = (
  ["windows-x64", "macos-arm64", "macos-x64"] as const
).flatMap((key) => {
  const installer = RELEASE.installers[key];
  return installer ? [{ key, installer }] : [];
});

/** True when the release has any macOS build. The download page's `#macos`
 *  section is either an explanation or a list of two, and this decides which. */
export const HAS_MACOS_BUILD = AVAILABLE_INSTALLERS.some((entry) => entry.key.startsWith("macos-"));

/** Bytes as a person reads them, e.g. `2.0 MB`. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kib = bytes / 1024;
  if (kib < 1024) return `${kib.toFixed(0)} KiB`;
  return `${(kib / 1024).toFixed(1)} MB`;
}

/** `07 Dec 2026`, without pulling in a date library or a locale-dependent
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
  return `${day} ${months[index]} ${year}`;
}
