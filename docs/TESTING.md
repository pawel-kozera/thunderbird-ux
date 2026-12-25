# Testing and compatibility

Target: Thunderbird desktop 162.x. The release preserves the existing extension ID and permissions.

## Automated checks

Seven Node.js suites exercise mocked native stylesheet registration, settings migration, layout read-back, undo, safe mode, optional Conversations detection, compose controls and open-shadow-root cleanup. The Chromium settings-page smoke test runs against a mocked Thunderbird runtime and checks navigation, pending edits, mutually exclusive account markers, apply, radius dependencies and narrow viewport layout. Static validation checks JavaScript syntax, CSS parsing, SVG XML and archive integrity.

These tests do not execute privileged APIs in Thunderbird. The supplied screenshots from the previous installed release provide useful visual evidence, not verification of this release. Thunderbird 162 was unavailable in the build environment. Complete the following acceptance checks before describing this version as fully runtime-verified or broadening compatibility.

## Manual acceptance checklist

- Install over v1.5 in a separate profile; confirm preferences persist and no new permission changes appear.
- Check native folder pane, message list in Cards and Table views, Quick Filter and active filter states, keyboard focus, star and spam flame. Verify high contrast, narrow windows, 125% and 150% scaling, all palettes and light/dark system changes.
- Try every appearance toggle, radius setting and workspace preset; verify native read-back, undo and preservation of mail selection. Confirm that settings changes persist after a restart.
- Open a compose window and inspect recipients, subject, formatting, attachments and Send. Test sending/drafts with a disposable account, not real correspondents. Native security, identity, recipients and encryption must remain intact.
- With standalone Conversations installed, toggle its adapter. Check single messages, threads, inline reply controls, attachments, junk warning and native privacy/security notices. Verify no mail data changes. Some closed or changed component roots may keep their original appearance; email body formatting remains the reader's responsibility.
- Disable appearance and the extension; verify custom styles are removed. Workspace layout is intentionally retained. Check no duplicates after reopening tabs or restarting.
- Check performance with a large inbox. Optional initials and Conversations styling should remain scoped to rendered interface elements.

If an option fails, copy the troubleshooting report, note the exact setting and Thunderbird version, and attach a sanitised screenshot. Do not include real emails, names or credentials.

## 1.6 acceptance checks

Run `node tests/workspace.mjs` and the existing suites. Use a separate Thunderbird 162 profile with disposable folders to confirm bulk propagation independently of defaults, locked preferences, selected folders, server roots and partial failures. Confirm the current folder capture and all-open-tabs presets, startup after restoring mail tabs, and manual Today Pane visibility. Verify month navigation, selected/today/busy dates, events, task completion, address book notes, compact windows, 100–200% scaling, light/dark and forced colours. Do not test bulk propagation on important folders without understanding the lack of one-step undo.

Development checks use mock Thunderbird APIs and Chromium settings UI. This build has not been installed in a live Thunderbird 162 environment. The baseline is the local v1.6.0 build that the maintainer reported working; reconcile any separate public repository changes before release.

## 1.6.1 visual checks

- Enable Minimal tabs, open mail, Calendar, Tasks, Chat, Address Book and Settings tabs. Check selection, hover, keyboard focus, close controls and overflow at several widths.
- Check the Today Pane at narrow and wide widths. Ensure all seven weekdays, week numbers and month/year navigation remain readable and usable.
- Check day, week, multiweek and month grids, today/selected/weekend contrast, all-day and timed events, calendar-specific colours, declined/tentative events and drag/resize.
- Check the address book in card and table layouts, search, editing, contact notes, list selection and splitter resizing.
- Test System, Graphite, Midnight, Obsidian and Porcelain palettes, square panels, zero and maximum radius, and forced colours. Disable calendar/contact/tab styling separately and then disable the extension.
- Native calendar, contact and chat data must remain unchanged. New style rules are scoped to the main window or address book; the existing chat body and third-party notes add-ons are not replaced.
- Current upstream markup was checked for calendar variables, mini calendar header, address book and tab layers. Exact Thunderbird 162 rendering of this new XPI remains to be tested.

## 1.6.2 sender avatars

With Cards View enabled, toggle Show sender avatars. Verify sender, date, subject, unread state, account colour, spam, star and attachment icons remain visible in two- and three-row cards, compact and spacious density, narrow and wide panes. Scroll through a large inbox and switch folders; recycled rows must show the correct initials. Check names with multiple words, email-only senders and non-Latin characters. Switch between marker dots, default markers and hidden markers. Disable avatars and verify the original layout returns. Check forced colours. Table View must remain unchanged.

## 1.6.3 performance and status checks

Run `node tests/avatars.mjs`. The simulated DOM tests verify initial and changed-row updates, expanded groups, recycled cards, no repeating timer, no colour reads in neutral mode, bounded colour reads, forced-colours handling and cleanup. This is not a native performance benchmark. In Thunderbird 162, compare scrolling, folder switching and group expansion with avatars disabled, neutral and account-coloured, using the profiler if needed. Check mixed accounts, missing markers and single-account folders. Confirm that ordinary remote-content and junk notices use the accent, that all native actions remain accessible, phishing warnings retain severity, and quota warning/critical states remain distinct. Check light/dark, forced colours, compact density and narrow panes. This local unsigned build requires live acceptance testing; reconcile independent public repository changes before submission.

## 1.6.4 selection regression

Open several messages by mouse and keyboard, including unread messages becoming read. Confirm all visible avatars remain present; expand groups, switch folders, close/reopen tabs, and disable avatars. Nested reader navigation must not tear down the list observer. Live Thunderbird acceptance remains required.
