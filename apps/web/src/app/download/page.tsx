import type { Metadata } from "next";
import { DownloadPanel } from "@/components/download-panel";
import { PageHeader, PageShell } from "@/components/page-shell";
import { RELEASE, formatReleaseDate } from "@/data/release";

export const metadata: Metadata = {
  title: "Download",
  description: `Download Skyboy ${RELEASE.version} for Windows 10/11. Open source, MIT licensed, unsigned. macOS is not available yet.`,
};

export default function DownloadPage() {
  return (
    <PageShell current="/download">
      <PageHeader
        eyebrow="Download"
        title={`Skyboy ${RELEASE.version}, for Windows.`}
        lede={`Released ${formatReleaseDate(RELEASE.publishedAt)}. One installer, with its size and SHA-256 below. This is an early, unsigned build, and macOS is not available yet.`}
      />
      <DownloadPanel />
    </PageShell>
  );
}
