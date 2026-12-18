# Thunderbird UX

<img src="extension/icons/studio-icon-128.png" width="80" alt="Thunderbird UX hand-drawn envelope icon">

A quieter, more considered email experience for Thunderbird. Native first, lightweight and configurable.

**Made by PK Studio** · [pkozera.com](https://pkozera.com) · [GitHub](https://github.com/pawel-kozera/thunderbird-ux)

Thunderbird UX refines the existing desktop interface rather than replacing it. It uses plain JavaScript, CSS and SVG, with no runtime frameworks, accounts, servers or telemetry. Thunderbird remains responsible for receiving, reading, composing and sending mail.

<img width="1220" height="808" alt="04-porcelain-workspace-clean" src="https://github.com/user-attachments/assets/6430c6f0-cb10-48b4-87a9-dd35aeea5fae" />
<img width="1220" height="808" alt="03-appearance-settings-clean" src="https://github.com/user-attachments/assets/bd866fd5-fc24-4314-9028-eff985d743e2" />
<img width="1220" height="808" alt="02-focus-workspace-clean" src="https://github.com/user-attachments/assets/cc535720-f43a-42fc-9c81-44666f121305" />
<img width="1511" height="808" alt="01-obsidian-workspace-clean" src="https://github.com/user-attachments/assets/526eaefd-4ca3-44ab-bc28-430ffc591ee3" />


## Features

- Five appearance modes: System, Graphite, Midnight, Obsidian and Porcelain.
- Four accent colours, adjustable corner radii and optional panel borders.
- Cleaner message cards, search, toolbars, reading headers and attachment controls.
- Native workspace presets, unified folders, date or conversation grouping and session-based undo.
- Optional sender initials, account markers, unread dots and Phosphor action icons. Spam and Quick Filter retain native icons.
- Optional compose toolbar, recipient and attachment styling.
- Optional styling for the separately installed Thunderbird Conversations add-on, including its existing inline reply controls.
- Local settings backup, restore defaults, reduced motion, safe mode and troubleshooting report.

## Installation

Requires Thunderbird **162.x** (desktop). Other versions are not declared compatible.

1. Download `thunderbird-ux-v1.5.2.xpi` from [GitHub Releases](https://github.com/pawel-kozera/thunderbird-ux/releases/latest).
2. In Thunderbird, open **Add-ons and Themes**, click the gear and choose **Install Add-on From File**.
3. Select the XPI and review the permission prompt. Restart Thunderbird after installing or updating.
4. Open **Thunderbird UX → Preferences**, choose your appearance and select **Apply appearance**.

For the intended layout, choose Modern or Focus under Workspace, and use Thunderbird's Cards View. Existing users can install over v1.3–1.5 without changing their add-on identity. If upgrading from the old three-component releases, switch to Thunderbird's System theme and disable the separate Thunderbird UX Theme and Controls before updating the Native component.

### Settings

| Section | Controls |
| --- | --- |
| Appearance | Palette, accent, radius, panel borders and action icons |
| Workspace | Layouts, grouping, unified folders and undo |
| Mail experience | Message cards, reading pane, compose, navigation and Conversations |
| Advanced | Appearance on/off, reduced motion, import/export and troubleshooting |

Appearance changes take effect on Apply. Reopen the affected tab or Write window if needed. Layout and grouping changes use native Thunderbird commands and take effect immediately. Use Thunderbird's own settings for message density, sender name formatting, card row count and email body font size.

### Optional Conversations support

Install and enable [Thunderbird Conversations](https://github.com/thunderbird-conversations/thunderbird-conversations) separately, then enable **Match Conversations to Studio** under Mail experience. Thunderbird UX is fully independent of that add-on; the adapter styles its interface without incorporating its rendering or sending engine. Native Thunderbird replies still use the native compose window. Inline reply functionality belongs to Conversations, not Thunderbird UX.

## Permissions and privacy

Thunderbird UX uses storage for preferences, theme for colours and management to detect legacy components and optional Conversations support. The Experiment API requires Thunderbird's unrestricted-access permission because native desktop surfaces cannot all be styled through ordinary themes. Review the source before installing if you have concerns about this permission. There are no external network requests in the extension, and no message body processing, account sync or full-inbox scanning. Optional initials use visible sender labels locally; diagnostics contain interface counts and technical state rather than email contents. Native mail actions and security protections are not replaced. The Conversations adapter adjusts its junk warning appearance while retaining its meaning and actions.

Disable custom appearance under Advanced, or disable the extension, to remove its styling. Native layout changes persist until changed again. Preferences remain local.

## Build and test

No npm install or bundler is required. Python 3 packages the files; Node.js runs the regression suites.

```sh
python build.py
node tests/check.mjs
node tests/release.mjs
node tests/compatibility.mjs
node tests/compose.mjs
node tests/shadow.mjs
```

The XPI is generated in `dist/`. Optional settings-page smoke test: install Python Playwright and Chromium, then run `python tests/settings-ui.py` (set `CHROMIUM` to your executable path if needed). These are development-only dependencies. See [testing](docs/TESTING.md) for manual acceptance checks and [changelog](CHANGELOG.md) for release changes.

## Feedback

Please [open a GitHub issue](https://github.com/pawel-kozera/thunderbird-ux/issues/new) with your Thunderbird version, operating system, affected setting, steps to reproduce and a sanitised screenshot if relevant. Advanced → Troubleshooting → Copy report can help. Remove any personal or sensitive information before sharing.

## Licence and credits

Thunderbird UX is an independent PK Studio project, not an official Thunderbird product. Project code: MIT (see [LICENSE](LICENSE)). Phosphor SVG assets retain their MIT notices; see [third-party notices](extension/THIRD_PARTY.md). Thunderbird Conversations by Jonathan Protzenko and contributors is an independent MPL-2.0 project; its interface was referenced for compatibility only. No upstream Conversations code is bundled.
