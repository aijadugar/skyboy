# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2025-08-15

### Added
- Initial release of Skyboy desktop notifier for Claude Code and Codex.
- Windows installer (unsigned, SHA‑256 checksum available).
- Hook binary `skyboy-hook` that translates agent events into Skyboy events.
- Rust core (`apps/desktop/core`) with event handling and notification logic.
- React UI (`apps/desktop/src`) with session list, settings, and sound gallery.
- Website (`apps/web`) with marketing pages, docs, and download flow.
- Protocol package (`packages/protocol`) defining the event format.
- Design‑tokens package (`packages/design-tokens`) for shared CSS custom properties.

### Changed
- (none)

### Fixed
- (none)

### Deprecated
- (none)

### Removed
- (none)

### Security
- (none)
