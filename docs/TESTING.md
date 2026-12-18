# Testing and compatibility

Target: Thunderbird desktop 162.x. The release preserves the existing extension ID and permissions.

## Automated checks

Five Node.js suites exercise mocked native stylesheet registration, settings migration, layout read-back, undo, safe mode, optional Conversations detection, compose controls and open-shadow-root cleanup. The Chromium settings-page smoke test runs against a mocked Thunderbird runtime and checks navigation, pending edits, mutually exclusive account markers, apply, radius dependencies and narrow viewport layout. Static validation checks JavaScript syntax, CSS parsing, SVG XML and archive integrity.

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
