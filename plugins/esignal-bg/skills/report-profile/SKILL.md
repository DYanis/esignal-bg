---
name: report-profile
description: Use when saving, changing, reusing or deleting local contacts for named reports in Bulgaria.
---

# Personal contacts

Use [local files](../report-bulgaria/references/local-files.md) only on the sender's own trusted computer. For a competition tip, stop before any lookup unless the sender has chosen a named route. Never load a profile for an anonymous tip, another person, a shared chat or a public browser session. Keep profile values away from delegated agents, the public service, site support and search queries.

1. For a named draft, first check which fields the verified recipient actually requires. Use `profile_status` to see only field names and reuse choices. Do not fetch a whole profile by default.
2. Use `reuse_profile` for the intersection of required fields and the user's prior `auto_fill` choices. Use only those values in the private draft. For an existing field without that choice, ask permission for this recipient before `read_profile`. Ask for missing required details once. Skip optional details unless requested.
3. Offer to save the selected fields locally. Ask separately which ones to fill automatically in future named drafts. State exactly what will be saved, which values will be replaced and how to remove them. Use `save_profile` only with consent. It replaces the profile. To update a subset, first get permission to keep the other values. If unsure, leave existing data alone.
4. Only full name, email, phone and postal address are supported. Never store identity numbers, account access, health details, payment data, signatures or evidence. Explain Windows account encryption or local file permissions on macOS and Linux. If private storage is unavailable, let the user fill the fields directly in the official form. Do not use chat memory as a substitute.
5. Show the final fields for review each time. Reuse never grants permission to put them on a website, attach a file or send a report. Return to the [approval steps](../report-bulgaria/references/filing.md).
6. To stop automatic reuse, confirm the fields to keep and save them without `auto_fill`. On a confirmed deletion request use `delete_profile` and check `profile_status`. Explain that existing drafts, case records, calendar events, chat history and delivered reports are separate.
