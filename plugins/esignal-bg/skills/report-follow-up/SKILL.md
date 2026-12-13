---
name: report-follow-up
description: Check the status of an existing Bulgarian report, save a receipt or registration number, list local cases, set a reminder, or stop follow-up. Never file again as a status check.
---

# Follow up on a report

Check which case and which source the user wants. With permission, use [local files](../report-bulgaria/references/local-files.md) to `list` summaries and `show` just the matching case. Confirm the office and date if several match. When no record is available, ask for a private copy of the receipt or the minimum details needed for this check. Do not request private links or credentials. Let the user handle anonymous channels, sign-in, codes and signatures.

## Check once

- Use the authority's own status page or, with permission, look for a matching confirmation in the user's mailbox. Scope the lookup to the known sender, case and date range. Do not open unrelated mail, follow unverified links or send messages. Never pass a reference to public search or the eSignal.bg server.
- Compare the office, date, case and exact reference. Separate a mail receipt from an official registration number. If the office only accepts phone or in-person checks, give its verified contact and a short script. Do not invent a status or a deadline.
- Give the source, time checked, latest known state, reference if appropriate, and next step. If saving was approved, use `update` on a saved record. If the sender used a temporary draft or filed independently, ask before using [save_outcome](../report-bulgaria/references/local-files.md#start-tracking-later) with the observed result. Never recreate the draft, file again or share counts for a follow-up record. Keep uncertainty visible until there is new evidence. If access fails, preserve the last known state. A status check never authorizes a new filing, withdrawal, appeal or reply.

## Offer recurring checks

After a filing or manual handoff, ask whether to follow up. Offer a one-time reminder or repeat checks, for example weekly. Agree on the first date, time zone, interval, permitted source, end date and stopping rule. Do nothing recurring without explicit permission.

Use the host's built-in scheduler only if it can access the approved private record and source at run time. Give it a neutral title and the opaque local case ID. Leave personal data, links, numbers and message contents out of the task. Use these instructions with the agreed limits.

> Read only the agreed local case and source. Check once for a verified change. Save the outcome only if allowed. Notify me of a change, a required action or lost access. Stop on closure, the agreed end date or cancellation. Pause if access needs a person, the record is missing or the match is uncertain. Never send, reply, file, pay or share a count.

Read back the schedule, next run, scope and end condition. If the device or source will be unavailable, explain that limit. Never report a schedule as active without confirmation. On cancellation or closure, stop the matching task and verify the result. Never cancel unrelated tasks.

If no scheduler can check the source, offer a local `reminder` calendar file for a saved case. Explain that it needs import and reminds the user to check manually. A calendar file cannot monitor a website. When there is no file tool, give a date and a private reminder text. Do not imply a background check will run.

On request, delete only a confirmed local record with `delete_case`. Check separately for imported reminders, copies and scheduled tasks. This does not withdraw a report from an authority.
