# Private files on this device

Use this helper only in a local session on the sender's own trusted computer. It cannot verify an authority, submit a report, monitor a website or read mail. Skip it for anonymous tips. If the host cannot use private local files and input, stop at a draft and offer manual filing.

Use Python 3.11 or newer. PDF creation also needs ReportLab and a TrueType font with Bulgarian letters. Use an existing local environment or let the user choose one. Never install packages in the plugin. Run the command from this skill's directory.

```text
python -B scripts/local.py
```

Pass one UTF-8 JSON object on standard input. Read one JSON result in private. Never put personal details in command arguments, a shell command, logs, a public link or the plugin folder. Do not copy private input into a script or a transcript. A nonzero exit means stop. Errors contain a short code. If a case operation was interrupted, check its outcome with `show` before continuing. For a switch to anonymity, use the exception under Cancel or edit.

## Review a draft

Ask before creating a local PDF. Ask separately whether to save a case. Use `save_case` set to `false` for a temporary draft. Profile storage is always separate. The default `view` is `pdf`. For review on a visible official form, set `view` to `form` at the top level. This alternative needs no ReportLab. It binds the same fields and files without creating a PDF. Use it only when the host can show the complete form and check it again before sending.

```json
{
  "op": "preview",
  "save_case": false,
  "report": {
    "topic": "parking",
    "lang": "bg",
    "recipient": "Example municipal office",
    "channel": "form",
    "url": "https://example.invalid/form",
    "fields": {"message": "Примерен текст за преглед."},
    "attachments": []
  }
}
```

- Choose one `topic` from `parking`, `driving`, `consumer`, `tax`, `competition`, `health` and `food`. Set `lang` to `bg` or `en` for PDF labels. Supply the actual text in the language required by the office.
- Use one verified `recipient` and an exact public HTTPS `url` with a lower-case host. Use a public form page or the public page that lists the email address. Only the named tip query `?tab=0` is supported. Never include a private link, token or account URL. Add a short `account` label inside `report` if a sending account is involved.
- Use `channel` set to `form`, `email` or `manual`. Email requires one `to` address in `report` and a `subject` in `fields`. Use `manual` for tax reports, restricted fields, personal filing and signatures other than an explicitly accepted [signature image](signature.md). Never add a hidden recipient or an extra file.
- Put the exact final values into `fields`. Include `message`. Optional keys are `subject`, `category`, `subcategory`, `office`, `region`, `municipality`, `town`, `district`, `location`, `map_point`, `date`, `time`, `merchant`, `merchant_address`, `website`, `purchase_date`, `product`, `amount`, `request` and the four contact keys below. All values are plain text. Only `message` and `request` allow line breaks.
- Use `attachments` for the absolute paths of the final local files the user selected. Never use links, network drives or synced folders. The helper accepts up to ten files with a combined limit of 512 MiB. Check the office's own limits. It hashes the file bytes and displays each filename, size and SHA-256 fingerprint. It does not copy evidence. Check each file privately with the sender.
- Never supply identity numbers, passwords, codes, CAPTCHA answers, login details, payment data or medical records, even in free text or files. The helper checks the structure. It cannot tell what the content means. If the actual form needs a field the helper cannot represent, leave filing to the user.
- If no suitable system font is available, add `font` at the top level with the absolute path of a trusted local `.ttf` font. Stop if the preview fails or a character is missing.
- For an eligible plugin send with counting available, pass `count_for` at the top level of `preview` or `preview_signature`. Use the verified [authority group](filing.md#optional-public-counts). This prepares two choices and grants no permission. Omit it for manual filing.

Show the user the private `pdf` or the whole form, all final values and attachments, and the expiry in local time. The ordinary `preview` PDF is for review only. Never attach it. For an accepted [signature image](signature.md), review the new PDF separately. Keep the `case_id` and full current `digest` for the local check. The digest binds the report, files, approval period, storage choice and review copy. If anything changes, follow the steps below.

## Cancel or edit

Each `preview` starts a separate case. It cannot tell that one draft replaces another. On an edit, changed file or cancellation, immediately stop using the old approval. Before any edit or replacement, cancel that exact unsent preview by its original ID.

```json
{"op":"cancel_preview","case_id":"<id>"}
```

Check for the same ID and `cancelled`. This blocks both `claim` and `handoff`. It keeps saved history. Ordinary review copies expire as usual. Cancellation removes the signature PDF immediately. Never use `delete_case` to revise a draft. If the check fails or is interrupted, stop. Check `show` for the same ID. A pending attempt or handoff needs an outcome check, even if the user now wants to cancel. A local change cannot recall a submission.

When the sender withdraws the choice to give a name for a competition tip, the only allowed local action is to cancel the known unused named preview. Skip `show` even after an interruption. If cancellation is uncertain, warn that the old draft may still be active. Leave any check for earlier delivery to the sender before they file privately.

On cancellation, stop there. For an edit, only a confirmed cancellation or known unused expiry allows a fresh preview. Review it and get new approval even if the sender restores the original text.

## One filing attempt

Show the exact `approval_text` and, if present, `send_only_text` as alternatives for the reviewed draft. Use the exact phrases as reply choices if supported. The suffix identifies the version. Never generate the sender's answer. Only the host can check who gave approval. Manual cases have no approval phrase.

Immediately before the one approved action, compare the live destination, sending account, fields and files with the preview. Pass the current full `report` to `claim`, together with `case_id`, `digest` and `approval` containing the exact reply. Never reuse a previous reply. If there is a mismatch, a changed page, a delay past expiry or any doubt, stop.

Only a successful `claim` returning `pending` lets the host make that one attempt. A preview expires after 15 minutes. The claim records that the attempt may start. It never proves transmission. Keep the approved files unchanged through submission. If no safe host action is possible, stop. A repeated or parallel claim, a changed file or PDF, or a duplicate recorded attempt blocks another send. The duplicate check compares destination, fields and file contents regardless of the account label. The full approval still binds the exact account. For temporary cases the check lasts 15 minutes from claim or handoff. Deleting a record ends its protection. Never rely on a new draft as proof that an earlier attempt failed.

For personal filing use `{"op":"handoff","case_id":"<id>"}` instead of claiming. It prevents later host submission. Let the user check the official page, documents and evidence again. A handoff proves no delivery. If already claimed, check the outcome before suggesting any manual filing.

## Keep or remove a case

- Use `{"op":"list"}` for saved summaries and `{"op":"show","case_id":"<id>"}` for one record. Saved cases keep the topic, office, public page, channel, dates, status history, optional references and comparison hashes. They omit the report text, contact values, account label and evidence paths. The temporary PDF contains the actual review details.
- For a saved case, record the observed outcome with `update`. Use `source` set to `user`, `portal`, `email`, `paper` or `phone`. For a timeout or unknown result use `uncertain`. Check the same case for evidence before any further action. Use `sent` only for evidence of transmission, `confirmed` for an acknowledgement, `registered` for an official number and `closed` when finished. Do not promote a case without evidence.
- Add an optional short `receipt` reference. For `registered` include `registration`. To correct a reference, repeat the current open status with the new reference. Never save a private URL, a reference that grants access or a receipt document. The helper stores the latest references and a dated list of status changes.
- Delete one case, its PDF and local calendar file only on request with `{"op":"delete_case","case_id":"<id>","confirm":true}`. Keep the user's original files. Copies, imported calendar events and host tasks need separate removal.

```json
{"op":"update","case_id":"<id>","status":"registered","source":"portal","registration":"SAMPLE-1"}
```

### Start tracking later

If a report was filed separately or the sender chose a temporary draft, ask whether to save only the result for follow-up. Check for an existing record first. Use `update` on a matching saved case. With new permission, use `save_outcome` for an observed result. Use the same topic, office and public page as the draft. Include `case_id` for a temporary claim or handoff that is still available. Omit it for an independent filing or an expired record. Include `reported_on` only if the original filing date is known. Use the same sources, status values and references as for `update`.

```json
{"op":"save_outcome","consent":true,"topic":"parking","recipient":"Example municipal office","url":"https://example.invalid/form","reported_on":"2025-11-01","source":"paper","status":"registered","registration":"SAMPLE-1"}
```

This creates no draft or permission to send. A record with `follow_up_only` can receive updates and reminders. Never share a public count for it. A record created without a draft has no file or message hashes to compare. Always check existing cases before any new filing.

## Optional count check

For a new submission, only a successful `claim` returning the reviewed `count_for` permits this check. First verify actual delivery and follow the [count rules](filing.md#optional-public-counts).

- For a saved case, record the result with `update` first. Do not pass `verified_status`.
- For a temporary claim, include `verified_status` set to the observed `sent`, `confirmed` or `registered`. Reserve before expiry and before converting to a follow-up record. Never save a case just to count it.
- Run `prepare_count` with the local `case_id`, `consent: true`, the matching `outcome` and the verified `submitted_on` date. For a separately requested later receipt on a saved, counted submission, omit the date and use `receipt_for_previous` only with fresh permission.

Pass only the successful reservation's returned fields once to `share_report_count`. Never include the local ID or reference. Only after confirmed success run `confirm_count` locally with `case_id` and the same `outcome`. If a check fails or `count_attempt` remains, stop. A lost response may already have changed the total. Never retry. Deleting the case cannot undo a count.

## Optional contacts

Ask which fields the sender wants to keep. Use only `full_name`, `email`, `phone` and `postal_address`. Saving replaces the whole profile. Confirm the full new selection first. Ask separately which of those fields to fill in future private drafts. Without that choice, omit `auto_fill`. To stop automatic reuse, save the chosen fields again without `auto_fill`.

Use `{"op":"profile_status"}` to check saved field names and reuse choices without reading values. After confirming a named route, use `reuse_profile` only for required fields in `auto_fill`. For the others, ask before using `read_profile` for this recipient. Keep values in the private preview. Automatic reuse never allows an upload, a send or an anonymous tip.

```json
{"op":"save_profile","consent":true,"fields":{"email":"sender@example.invalid"},"auto_fill":["email"]}
```

```json
{"op":"reuse_profile","fields":["email"]}
```

```json
{"op":"read_profile","consent":true,"fields":["email"]}
```

```json
{"op":"delete_profile","confirm":true}
```

Deleting the profile leaves cases, existing previews and submitted reports unchanged.

## Optional calendar file

Offer this only if the sender wants a reminder for an open saved case. Confirm a future first time, last time and number of days between reminders. Convert their local times to UTC. The schedule repeats at a fixed UTC time, so local time can change with daylight saving.

```json
{"op":"reminder","case_id":"<id>","consent":true,"start":"2030-01-03T08:00:00Z","end":"2030-02-28T08:00:00Z","interval_days":7}
```

The result points to a local `ics` file with a neutral identifier. The user must import it into their chosen calendar. Explain that calendars may sync copies. Importing creates reminders only. No automatic check runs. To stop or replace reminders, remove the old series in the calendar.

## Storage limits

Records live in `.esignal-bg` in the current user's home, outside the plugin. Windows protects the records with current-user DPAPI encryption and restricts folder access to the owner. POSIX uses mode `0700` on the folder and `0600` on files. PDFs and calendars are readable files. Use a private, local, unsynced home directory. Avoid shared accounts.

A temporary draft needs a short-lived record with an opaque ID, channel, dates, status and comparison hashes. It is absent from `list`. The review copy expires 15 minutes after creation. A temporary attempt stays for 15 minutes after claim or handoff to prevent duplicate sends. The next successful command after each deadline clears the expired data. Delete earlier only at the user's request. There is no background cleanup. Saved cases and profiles remain until deleted.
