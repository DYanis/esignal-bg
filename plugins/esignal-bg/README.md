<img src="./assets/icon.png" width="64" height="64" alt="">

# eSignal.bg

**Easily submit reports to public authorities across Bulgaria.**

Describe what happened in your own words. eSignal.bg helps you find the right office, asks for missing facts and evidence, and prepares a report in Bulgarian. You can ask questions in English or Bulgarian.

> A car is blocking a pavement in Sofia. Where can I report it? Help me prepare a draft. Do not send it.

You can also ask about unsafe driving, a warranty dispute, a missing receipt, a suspected cartel, indoor smoking or unsafe food. If you are unsure where to start, ask which office can help.

## What happens next

1. Check the official link and the fields the office needs. Review any public text and files.
2. Review a private PDF or the visible form. Your approval lets the plugin send that draft once through a supported form or email. A change needs new approval.
3. You handle sign-in, human checks, declarations, sensitive details and signatures. You file tax reports and formal competition petitions yourself. For anonymous competition tips, you get guidance only. If your app or the office requires personal filing, follow the official steps.
4. Save the reference number in your own files if you want. Choose a follow-up check or a reminder. A calendar file only reminds you to check.

In immediate danger, call 112 from a safe place. This independent project does not represent the Bulgarian government.

## Setup

In Claude Code, enter each command separately.

```text
/plugin marketplace add DYanis/esignal-bg
/plugin install esignal-bg@esignal
```

See [installation and examples](https://esignal.bg/en/install). The plugin includes ten skills. Two helpers check public sources in apps that support them. The optional online connection provides guides and community totals with no account. A connection by itself does not install the skills.

For local records use a private computer with Python 3.11 or newer. The PDF option also needs ReportLab and a TrueType font with Bulgarian letters. A visible form review works without ReportLab. See [local file controls](skills/report-bulgaria/references/local-files.md). If private files are unavailable, you can still ask for a draft and keep your own copy.

## Privacy and help

If the office accepts a signature image, ask to [sign one PDF](skills/report-bulgaria/references/signature.md). In a supported private chat, draw your mark or choose a cropped photo where available. Confirm that PDF and review the result. The chat may keep the mark. The public server receives a temporary label and settings, never the mark or PDF. Signing does not send anything to the office.

The public server takes a topic and language for guides. At final review you can send with or without a count. After a successful send, counting shares only your choice, the outcome, the authority group and filing date. Never send report text, contacts, evidence or reference numbers to the server. Your chat app and the receiving authority have their own rules.

[Privacy](https://esignal.bg/en/privacy) · [Terms](https://esignal.bg/en/terms) · [Support](https://esignal.bg/en/support) · [Source and MIT license](https://github.com/DYanis/esignal-bg)
