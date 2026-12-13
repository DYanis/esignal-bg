# eSignal BG

This project helps people prepare reports for public offices in Bulgaria.
The plugin lives in `plugins/esignal-bg/`. The website and public tools live in `web/`.
Read [CONTRIBUTING.md](CONTRIBUTING.md) before making a change.

## Code Review Rules

Review the change against its base branch. Trace each changed path from the
user's request to the result. Report concrete problems on the lines that
cause them. Give a short example, the impact and a way to check the fix.
Use made-up details only. State which checks you ran and what you could not verify.

### Filing and follow-up

- Treat a wrong recipient, a duplicate filing or a way to send without fresh
  approval as a high priority issue. Check the [filing steps](plugins/esignal-bg/skills/report-bulgaria/references/filing.md).
- Check that each report has one verified office and a full preview. A change to
  the account, office, channel, text or evidence needs a new review. Permission
  to fill a form or upload a file does not give permission to send.
- Check expired approval, two attempts at once and an interrupted send. An
  unknown result must stay unknown until there is evidence. A follow-up must
  never send the report again. An email receipt alone is not a registration number.
- Keep sign-in and signatures with the sender. Check the special rules for tax
  reports and anonymous competition tips. For an immediate danger, stop the
  reporting flow and direct the person to 112.

### Privacy and public tools

- Flag exposure of private details as high priority. Keep contacts, drafts,
  evidence and case numbers out of public tools, logs, examples and releases.
  Check consent for each saved contact field and its reuse.
- Check `web/mcp.mjs` and `web/statistics.mjs` together. Guide requests take only
  a topic and language. Counts need a separate choice for each verified outcome.
  Store totals only. Never retry a count after an uncertain result.
- Keep the support form separate from filing. Use a test inbox stub. Never
  send real mail, file a report or change public totals during a review.

### Guides and checks

- Compare changes to an office or form with its official source and the area
  it serves. Check the matching skill and both languages in `web/topics.mjs`.
- Follow [the project checks](.github/workflows/checks.yml). In a local test
  environment, run `python -B -m unittest discover -s tests -v` from the root
  for plugin changes. Run `npm run check` in `web/` for website or tool changes.
  See [web setup](web/README.md) for prerequisites.
- Review comments are advice. Leave approval of contributions to @DYanis.
