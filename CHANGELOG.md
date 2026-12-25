# Changelog

## 1.6.4

- Restore sender initials when native selection resets card attributes.
- Reconcile rendered cards on selection without periodic polling.
- Keep avatar observers active during nested message document navigation.

## 1.6.3 — New Year update (combined release)

- Replaced the 900 ms avatar polling loop with event-driven updates of rendered cards.
- Added optional account-coloured avatars and reduced the avatar gutter.
- Coordinated remote-content and junk warnings and noncritical quota styling with the selected accent; retained critical severity styling.
- Avoided redundant stylesheet re-registration.
- Includes all 1.6.0–1.6.2 improvements below.

## 1.6.2 — New Year update

- Refined sender avatars with up to two initials, aligned in a dedicated leading gutter.
- Preserved sender names, account markers and native card grid slots.
- Includes all workspace, calendar, contacts and tab improvements from 1.6.0 and 1.6.1.

## 1.6.1 — Workspace, Calendar & Contacts (combined public update)

- Refined the full calendar grid, navigation, event corners and current/selected day contrast.
- Improved mini calendar wrapping in narrow Today Panes, keeping month and year navigation available.
- Unified address book panels, contact lists, editing fields and contact notes with Studio.
- Refined the native tab background and selection indicator, including compact tab widths.
- Added calendar, task, contact and tab counts to troubleshooting.
- Includes all 1.6.0 improvements below; this is the combined distribution update.

### Included from 1.6.0 — Workspace & Calendar

- Ready-made Studio setups, five workspace layouts and optional launch defaults.
- Global list and density settings; current-folder capture, existing-folder propagation and new-folder defaults.
- Adaptive spacing, minimal tabs, calendar, Today Pane, tasks and address book/contact notes styling.
- Official download, GitHub and PK Studio links in About.
- Existing preferences and add-on identity preserved.


## 1.5.2 — Identity update

- Added the original PK Studio hand-drawn envelope icon.
- Linked the official GitHub repository in settings, metadata and documentation.
- No changes to mail handling, permissions or appearance settings.

## 1.5.1 — Public release preparation

- Simplified settings copy and status messages; moved diagnostics into Troubleshooting.
- Preserved unsaved appearance edits when refreshing the diagnostic report.
- Disabled the corner-radius slider while square panels are selected.
- Added confirmation before restoring defaults and prevented edits during application of settings.
- Preserved native input icon backgrounds in additional search rules.
- Retained native spam and Quick Filter icons, optional Conversations styling, native compose refinements and all Studio palettes.
- Added a reproducible XPI packager, settings-page smoke tests and public-facing documentation.

## 1.5.0 — Native Polish

- Improved optional Conversations header, compact reply controls, recipient fields and junk warning presentation.
- Preserved native spam flame and Quick Filter icon semantics.
- Retained the lightweight native architecture and optional compose styling.
