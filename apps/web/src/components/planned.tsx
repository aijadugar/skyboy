/**
 * The marker for anything the app does not do yet.
 *
 * One component rather than a convention, so that "Planned" reads the same
 * everywhere and a reader can spot it at a glance. It uses the site's existing
 * badge style, which is real CSS in `globals.css` rather than one of the
 * configured Tailwind tokens.
 *
 * The rule this enforces is the repository's own: do not describe a feature in
 * the present tense if it is not in the shipped build. v0.1 is notifications
 * only - the prompt queue, phone push, voice, webhooks, auto-update and a real
 * account are all still ahead.
 */
export function Planned({ label = "Planned" }: { label?: string }) {
  return <span className="sk-badge">{label}</span>;
}
