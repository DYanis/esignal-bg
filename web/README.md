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

## Link to the public listings

The ChatGPT and Claude buttons open setup steps in the visitor's language. After each directory publishes the plugin, set `CHATGPT_PLUGIN_URL` or `CLAUDE_PLUGIN_URL` to its verified public page. Use the direct link without tracking codes. Keep each setting empty until the listing opens when signed out.

## Use the public tools

The remote endpoint is `https://esignal-bg-production.up.railway.app/mcp`. It uses Streamable HTTP, a transport for the Model Context Protocol (MCP). Each call stands on its own. There is no login.

| Tool | Input | Result |
| :--- | :--- | :--- |
| `get_reporting_guide` | A topic code and `bg` or `en` | An office, checklist, example and official links |
| `get_report_statistics` | None | Total reports sent and receipts shared |
| `share_report_count` | An outcome and separate consent | Updated totals after one voluntary contribution |

The topic codes are `parking`, `driving`, `consumer`, `tax`, `competition`, `health`, `food` and `unsure`. Use [the public directory](topics.mjs) to check links. The [filing guide](../plugins/esignal-bg/skills/report-bulgaria/references/filing.md) explains when each count applies. Never send text, evidence, contacts or case numbers to these tools. Never test a write against the live service.

On browsers that support WebMCP, the open page also offers read-only tools for guides and totals. Other browsers have the same links and controls. The website cannot file a report.

## Run in production

Build the [Docker image](Dockerfile) from this directory. Use one instance and a persistent volume. Railway supplies `PORT` and `RAILWAY_VOLUME_MOUNT_PATH`. Set `PUBLIC_URL` to the public HTTPS origin. The health check is `GET /health`.

For an OpenAI directory review, set `OPENAI_APPS_CHALLENGE` only to the public domain proof from the portal. The service displays that value to anyone who visits the verification path. Never put a private key there. Leave it unset to keep the route off.

The home page shows how to choose ChatGPT or Claude, then install eSignal.bg in ChatGPT. Six silent chats in Bulgarian or English cover a blocked ramp, a misleading discount, a missing receipt at a garage, mouldy berries, a restaurant overcharge and indoor smoking. The stories, photos and outcomes are fictional. The [English GIF](../docs/report.gif) shows the first story.

The browser loads one video at a time. With reduced motion or data saving on, each video waits for a click. Keep MP4 and WebM files for each story in `public`. The three WebP stills per language show the conversation, the app choice and the next chat. Change the video revision in `story()` in `pages.mjs` when you replace these files so browsers pick up the new set. Setup and topic pages rotate city pictures when visible and motion is allowed.

To include the optional Codex recording in a deployment, put the reviewed recording in `public/demo.webm` in the build folder. Check the recording for private content first. The server shows the link on the install page only when the file is present. The recording stays outside source control.

SQLite stores a single row of totals in `statistics.sqlite` on the volume. There is no visitor or event table. The totals can be inaccurate because there is no way to match a contribution to a person or verify it with an office.

The home page uses a saved language first. Otherwise, it checks the country of the IP address supplied by the host. This lookup runs in memory. It falls back to the browser language. An explicit `/bg/` or `/en/` link always wins.

For project feedback only, set `CONTACT_FROM`, `CONTACT_TO` and `RESEND_API_KEY` in private service settings. Use a verified sending domain and a send-only key. The form sends to one fixed inbox. Support messages go to email and are never added to SQLite.

## Sources and licenses

- [IP Location DB](https://github.com/sapics/ip-location-db) supplies the country file under the [Public Domain Dedication and License](https://opendatacommons.org/licenses/pddl/1-0/).
- The site serves [Manrope](public/manrope-license.txt) and [DM Sans](public/dm-sans-license.txt) locally.
- [Lucide](public/lucide-license.txt) supplies the navigation and checklist icons.
- The [topic and step illustrations](topic-icons.mjs) were drawn for this project.
- The [OpenAI](https://openai.com/brand/) and [Claude](https://www.anthropic.com/news) marks identify the apps. Their owners keep the rights to these marks. The MIT license for the code does not grant trademark rights.
