# Website and reporting tools

One Node.js 24 service runs the English and Bulgarian site and the remote tools. It has no user accounts. The full plugin handles personal files on the sender's computer. In the Claude directory edition, senders keep their own records.

## Run locally

From the `web` directory, use Node.js 24 and npm.

```sh
npm ci --ignore-scripts
npm run countries
npm run check
npm start
```

Open [the local home page](http://localhost:3000). Local totals start in memory. The contact form stays off without mail settings. Tests use made-up cases, temporary storage and a mail stub.

The country download checks the file against the published SHA-256 sum. Without the file, local development uses the browser language. Production needs the file.

For an offline check of the signature pad, install the Playwright Chromium browser once with `npx playwright install chromium --only-shell`. Run `npm run test:signature`. This uses a simulated chat and a geometric mark.

## Link to the public listings

The Claude button opens [eSignal.bg in Claude](https://claude.ai/plugins/id/daa611d9-8d5b-480a-b1f1-9c91ec28490c%40anthropic-plugin-directory). Leave `CLAUDE_PLUGIN_URL` unset to use this link. An empty value sends visitors to the local setup steps instead. You can also set a verified Claude Marketplace plugin URL.

Set `CHATGPT_PLUGIN_URL` to the [public eSignal.bg plugin in ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6b1ef4dff3c48191b6990c1563a50a52). Without it, the ChatGPT button opens setup in the visitor’s language. Use direct links without tracking codes. Check both the home and install pages in each language.

## Plugin installs on the home page

Set `pluginInstalls` in [pages.mjs](pages.mjs) to the sum of new installs across both plugin listings since launch. Match the last complete UTC day and include all surfaces. Exclude active installs, connector links, users and reports. Keep the last verified total if the figures do not cover the same period. Never commit exports or credentials.

## Use the public tools

The remote endpoint is `https://esignal.bg/mcp`. It uses Streamable HTTP, a transport for the Model Context Protocol (MCP). Each call stands on its own. There is no login.

| Tool | Input | Result |
| :--- | :--- | :--- |
| `get_reporting_guide` | A topic code and `bg` or `en` | An office, checklist, example and official links |
| `get_report_statistics` | None | Total reports sent and receipts shared |
| `share_report_count` | An outcome and separate consent | Updated totals after one voluntary contribution |
| `open_signature_pad` | Topic, language, random label, expiry and image settings | A private chat control for one reviewed PDF |

Run `npm run build` after changing the pad. The check command and Docker build include this step. The pad runs without network access. The sender can share a new mark directly with the active chat after an explicit choice. The server cannot see the mark or PDF. A host without image messaging needs a personal signing step. A signature image does not replace a qualified electronic signature.

The topic codes are `parking`, `driving`, `consumer`, `tax`, `competition`, `health`, `food` and `unsure`. Use [the public directory](topics.mjs) to check links. The two report totals remain available for older clients. They are separate from plugin installs. Never offer or call either statistics tool during filing or follow-up. Never send text, evidence, contacts or case numbers to these tools. Never test a write against the live service.

On browsers that support WebMCP, the open page also offers read-only tools for guides and totals. Other browsers have the same links and controls. The website cannot file a report.

## Run in production

Build the [Docker image](Dockerfile) from this directory. Use one instance and a persistent volume. Railway supplies `PORT` and `RAILWAY_VOLUME_MOUNT_PATH`. Set `PUBLIC_URL` to the public HTTPS origin. The health check is `GET /health`.

For an OpenAI directory review, set `OPENAI_APPS_CHALLENGE` only to the public domain proof from the portal. The service displays that value to anyone who visits the verification path. Never put a private key there. Leave it unset to keep the route off.

When you first play the video in a tab, you see how to choose ChatGPT or Claude and install eSignal.bg in ChatGPT. Six silent chats in Bulgarian or English show a blocked crossing, a misleading discount, a missing receipt at a garage, mouldy berries, a restaurant overcharge and indoor smoking. The reports and replies are fictional. The [English GIF](../docs/report.gif) shows the first story.

The player remembers the next story number in this tab, across reloads and language changes. If browser storage is blocked, the stories still rotate while the page is open. The browser loads one video at a time. Tap the video or focus it and press Space or Enter to pause or play. With reduced motion or data saving on, each video waits for you to start it.

Keep MP4 and WebM files for each story in `public`. The parking video starts with setup. Keep `data-chat-start` in `story()` in `pages.mjs` in sync with the first chat frame in seconds. Change the video revision when you replace the media. The WebP stills show the conversation, the app choice and the next chat. Setup and topic pages rotate city pictures when visible and motion is allowed.

To include the optional Codex recording in a deployment, put the reviewed recording in `public/demo.webm` in the build folder. Check the recording for private content first. The server shows the link on the install page only when the file is present. The recording stays outside source control.

SQLite stores a single row of voluntary report and receipt totals in `statistics.sqlite` on the volume. There is no visitor or event table. The totals can be inaccurate because there is no way to match a contribution to a person or verify it with an office.

The home page uses a saved language first. Otherwise, it checks the country of the IP address supplied by the host. This lookup runs in memory. It falls back to the browser language. An explicit `/bg/` or `/en/` link always wins.

For project feedback only, set `CONTACT_FROM`, `CONTACT_TO` and `RESEND_API_KEY` in private service settings. Use a verified sending domain and a send-only key. The form sends to one fixed inbox. Support messages go to email and are never added to SQLite.

## Sources and licenses

- [IP Location DB](https://github.com/sapics/ip-location-db) supplies the country file under the [Public Domain Dedication and License](https://opendatacommons.org/licenses/pddl/1-0/).
- The site serves [Manrope](public/manrope-license.txt) and [DM Sans](public/dm-sans-license.txt) locally.
- [Lucide](public/lucide-license.txt) supplies the navigation and checklist icons.
- The parking photo adapts two photos of The Mall in Sofia by The Mall I Tsarigradsko ([entrance](https://commons.wikimedia.org/wiki/File:The_Mall_Management.jpg) and [forecourt](https://commons.wikimedia.org/wiki/File:The_Mall_photo,_daylight.jpg)). The new scene adds a car at the crossing. The original photos and the adapted photo use [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- The [topic and step illustrations](topic-icons.mjs) were drawn for this project.
- The [OpenAI](https://openai.com/brand/) and [Claude](https://www.anthropic.com/news) marks identify the apps. Their owners keep the rights to these marks. The MIT license for the code does not grant trademark rights.
