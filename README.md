<p align="center">
  <img src="plugins/esignal-bg/assets/icon.png" width="104" height="104" alt="A white origami swallow with green and red folds">
</p>

<h1 align="center">eSignal.bg</h1>
<p align="center"><b>Easily submit reports to public authorities across Bulgaria.</b></p>
<p align="center">
  <a href="https://esignal-bg-production.up.railway.app/en/">English</a> ·
  <a href="https://esignal-bg-production.up.railway.app/bg/">Bulgarian</a> ·
  <a href="https://esignal-bg-production.up.railway.app/en/install">Install</a> ·
  <a href="https://esignal-bg-production.up.railway.app/en/privacy">Privacy</a> ·
  <a href="LICENSE">MIT license</a>
</p>

Describe the problem in Bulgarian or English. The plugin helps you gather evidence and writes a draft in Bulgarian.

> A car blocked the pavement in Sofia yesterday. Where can I report it? Help me prepare a draft. Do not send it.

**In immediate danger, call 112 from a safe place.** eSignal.bg is a free, independent project by [DYanis](https://github.com/DYanis). It covers incidents in Bulgaria. It has no government affiliation.

## Get started

### Codex

Run these commands in your terminal, then start a new session.

```sh
codex plugin marketplace add DYanis/esignal-bg
codex plugin add esignal-bg@esignal
```

### Claude Code

Enter each command in a Claude Code session.

```text
/plugin marketplace add DYanis/esignal-bg
/plugin install esignal-bg@esignal
```

### ChatGPT, Claude and Cowork

[Open eSignal.bg in Claude](https://claude.ai/plugins/id/daa611d9-8d5b-480a-b1f1-9c91ec28490c%40anthropic-plugin-directory) and choose **Add**. You may need to sign in. The [directory edition](plugins/claude-directory) covers all seven topics. You attach files and keep your own case numbers. For a saved contact profile, use the full GitHub edition. Install one edition at a time.

If your app accepts plugin uploads, use the matching ZIP from [Releases](https://github.com/DYanis/esignal-bg/releases). Your plan or workspace may limit which plugins you can add.

For public guides and totals, you can also add [the remote MCP connection](https://esignal-bg-production.up.railway.app/en/install#mcp). MCP is a way for a chat app to call a tool. This connection works without an eSignal.bg account. The full plugin adds the reporting skills. Browser actions, private files and scheduled checks depend on the app and your permissions.

## Choose a topic

| Problem | Where to start | Example |
| :--- | :--- | :--- |
| [Parking](https://esignal-bg-production.up.railway.app/en/guide/parking) | The municipality | A blocked ramp |
| [Unsafe driving](https://esignal-bg-production.up.railway.app/en/guide/driving) | Local Traffic Police | A past incident on the road |
| [Consumer rights](https://esignal-bg-production.up.railway.app/en/guide/consumer) | KZP, the consumer protection commission | A seller refused a warranty claim |
| [Tax and receipts](https://esignal-bg-production.up.railway.app/en/guide/tax) | NRA, also called NAP | A shop gave no receipt |
| [Competition](https://esignal-bg-production.up.railway.app/en/guide/competition) | KZK, the competition commission | Signs of a price agreement |
| [Public health](https://esignal-bg-production.up.railway.app/en/guide/health) | Regional health inspectorate, RZI or former HEI | Indoor smoking |
| [Food safety](https://esignal-bg-production.up.railway.app/en/guide/food) | BFSA, the food safety agency | Spoiled food |
| [Help me choose](https://esignal-bg-production.up.railway.app/en/guide/unsure) | Start with the facts | Two offices may be involved |

Each topic has a [skill](plugins/esignal-bg/skills) with links to official sources. Three more skills help you choose an office, manage your contact details and follow up. When the app supports private, separate checks, two helpers check the official route and the evidence required. They never need your identity or files.

## Review before sending

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="web/public/story-en.webp">
    <img src="docs/report.gif" width="660" height="440" alt="Install eSignal.bg in ChatGPT, type @eSignal.bg and select the plugin. Share a photo of a car blocking the crossing by The Mall in Sofia. After you approve, the assistant files the report with Sofia Municipality and checks for a reply on request.">
  </picture>
</p>

This is a fictional report. [Watch the parking story as a video](web/public/story-en.mp4) or see the [photo credits](web/README.md#sources-and-licenses).

1. **Check the recipient.** The assistant asks for missing facts and useful evidence. You choose whether to enter details or upload files on a site. Some forms save data as you type.
2. **Read the draft.** Check the account, office, text, files and what may become public. A change needs fresh approval. You handle sign-in, identity checks and signatures yourself.
3. **Choose whether to file.** A supported app can use the approved form or email once. If the office requires a personal step, or the app cannot send, finish on the official site. Check an unclear result before trying again.

If the office accepts a signature image, you can [add your mark to one PDF](plugins/esignal-bg/skills/report-bulgaria/references/signature.md) in a supported private chat. The chat may keep the image. Adding it does not file the report or replace a qualified electronic signature.
4. **Follow up.** Save the reference in your own files if you want. Choose a recurring check where supported, or import a calendar reminder to check yourself.

## Keep your records private

- Save only the contact fields you choose. You can ask the plugin to reuse those fields, stop using them, or delete them. A saved case keeps a short history and any reference numbers.
- The full plugin's file tools need a trusted computer and Python 3.11 or newer. To make PDFs, install `reportlab` in your Python environment and use a font with Bulgarian letters. See [local setup and controls](plugins/esignal-bg/skills/report-bulgaria/references/local-files.md).
- Records live in `~/.esignal-bg`. Windows protects records with your user account. macOS and Linux use private file permissions. PDFs and calendars are readable files. Keep them out of shared folders.
- At the final review, choose **Send and count anonymously** or **Send only**. The [public service](web/README.md) groups successful submissions by authority and filing day. Only overall totals are public. They are voluntary and unverified. The service cannot file or look up a report.
- Your chat app, mail provider and the receiving office have their own data rules. Keep passwords, ID numbers, health records and payment details out of chat. The [support form](https://esignal-bg-production.up.railway.app/en/support) is only for help with this project.

## Contribute

Read [how to propose a change](CONTRIBUTING.md). Anyone can open a pull request. DYanis reviews contributions. Use fictional examples in tests and [issues](https://github.com/DYanis/esignal-bg/issues). Never post a real report or attachment here.

See the [website and MCP guide](web/README.md) to run the service, and [the MIT license](LICENSE) to reuse the code.
