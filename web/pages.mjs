import {
  ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, Banknote, BookOpen, Building2,
  Cable, CalendarClock, CalendarRange, CalendarSync, Camera, CarFront, Check,
  ChevronDown, ChevronRight, CodeXml, Contact, Copy, Download, Eye, EyeOff,
  FileText, GitFork, Goal, Handshake, Images, Info, LayoutGrid, LifeBuoy, LockKeyhole,
  MapPin, Menu, MessagesSquare, MessageSquareText, Package, ReceiptText, Send,
  ShoppingCart, Sparkles, SquareTerminal, Store, Tag, TrafficCone, Video
} from 'lucide'
import { topics, urls } from './topics.mjs'
import { stepIcons, topicIcons } from './topic-icons.mjs'
import { swallow } from './swallow.mjs'
import { policies } from './policies.mjs'
import pkg from './package.json' with { type: 'json' }

const repo = 'https://github.com/DYanis/esignal-bg'
const checklist = {
  parking: [
    [MapPin, 'Място', 'Location'], [CalendarClock, 'Дата и час', 'Date and time'],
    [TrafficCone, 'Препятствие', 'Obstruction'], [Camera, 'Снимка', 'Photo']
  ],
  driving: [
    [CalendarClock, 'Кога и накъде', 'Time and direction'], [MapPin, 'Място', 'Location'],
    [CarFront, 'Нарушение', 'Incident'], [Video, 'Видеозапис', 'Video']
  ],
  consumer: [
    [Store, 'Търговец', 'Seller'], [ShoppingCart, 'Покупка', 'Purchase'],
    [MessagesSquare, 'Разговор с търговеца', 'Contact with the seller'], [ReceiptText, 'Документи', 'Documents']
  ],
  tax: [
    [Building2, 'Фирма и място', 'Business and location'], [Banknote, 'При покупка', 'For a purchase'],
    [CalendarRange, 'При невнесени осигуровки', 'For unpaid contributions'], [Contact, 'Данни за контакт', 'Contact details']
  ],
  competition: [
    [Building2, 'Участници', 'Businesses'], [Eye, 'Наблюдения', 'Observations'],
    [Handshake, 'Съмнения', 'Concerns'], [FileText, 'Документи', 'Documents'], [EyeOff, 'Анонимност', 'Anonymity']
  ],
  health: [
    [MapPin, 'Място', 'Location'], [CalendarSync, 'Дата и час', 'Date and time'],
    [Eye, 'Наблюдения', 'Observations'], [Images, 'Снимки', 'Photos']
  ],
  food: [
    [Store, 'Обект', 'Shop or restaurant'], [Package, 'Продукт', 'Product'],
    [Tag, 'Етикет', 'Label'], [ReceiptText, 'Доказателства', 'Evidence']
  ],
  unsure: [
    [MessageSquareText, 'Случай', 'Issue'], [MapPin, 'Място и време', 'Place and time'], [Goal, 'Желан резултат', 'Goal']
  ]
}
const languageFlags = {
  bg: `<path fill="white" d="M0 0h36v8H0z"/>
    <path fill="#00966e" d="M0 8h36v8H0z"/>
    <path fill="#d62612" d="M0 16h36v8H0z"/>`,
  en: `<path fill="#012169" d="M0 0h36v24H0z"/>
    <path stroke="white" stroke-width="5" d="M0 0l36 24M0 24L36 0"/>
    <path fill="#c8102e" d="M0 0l18 12h-3L0 2zM36 0L18 12V10L33 0zM36 24L18 12h3L36 22zM0 24l18-12v2L3 24z"/>
    <path stroke="white" stroke-width="8" d="M18 0v24M0 12h36"/>
    <path stroke="#c8102e" stroke-width="4.8" d="M18 0v24M0 12h36"/>`
}
const languages = Object.keys(languageFlags)
const release = pkg.version
export const films = ['story', 'story-candy', 'story-garage', 'story-berries', 'story-restaurant', 'story-lounge']
export const cities = [
  'sofia', 'plovdiv', 'varna', 'veliko-tarnovo', 'burgas', 'ruse', 'lovech',
  'blagoevgrad', 'vidin', 'gabrovo', 'pleven', 'smolyan', 'shumen', 'vratsa',
  'dobrich', 'kardzhali', 'pernik', 'kyustendil', 'yambol', 'sliven', 'pazardzhik',
  'silistra', 'razgrad', 'stara-zagora', 'montana', 'haskovo', 'targovishte'
]
const scenes = cities.map(city => '/' + city + '.webp?v=2')
export const pages = ['', 'install', 'support', 'privacy', 'terms', ...Object.keys(topics).map(k => 'guide/' + k)]

function escape(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function icon(shapes, size = 20) {
  const elements = shapes.map(([tag, attrs]) => {
    const attributes = Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ')
    return `<${tag} ${attributes}/>`
  }).join('')
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${elements}</svg>`
}

const chatgptMark = '<img class="openai" src="/openai-black.svg" width="38" height="38" alt="">'
const claudeMark = '<img src="/claude.svg" width="22" height="22" alt="">'

function story(t) {
  const playlist = films.map(name => '/' + name + '-' + t('bg', 'en'))
  const film = playlist[0]
  const revision = '?v=8'
  const poster = film + '-start.webp' + revision
  const play = t('Пусни видеото', 'Play video')
  return `<figure class="story" id="demo" data-chat-start="6.3" data-revision="${revision}" data-films="${playlist.join(' ')}">
    <svg class="skeleton" aria-hidden="true" viewBox="0 0 600 400">
      <circle cx="56" cy="50" r="15"/>
      <rect x="83" y="42" width="100" height="16" rx="8"/>
      <rect x="275" y="98" width="275" height="58" rx="29" fill="#d2eae3"/>
      <rect x="51" y="199" width="381" height="16" rx="8"/>
      <rect x="51" y="231" width="244" height="16" rx="8"/>
      <rect x="46" y="302" width="456" height="58" rx="29" stroke="#dce8e7" stroke-width="2" fill="white"/>
      <circle cx="473" cy="331" r="19"/>
    </svg>
    <a class="still" href="${film}.mp4${revision}" aria-label="${play}" aria-describedby="story-text">
      <img src="${poster}" width="1080" height="720" fetchpriority="high" alt="">
    </a>
    <template>
      <video width="960" height="640" muted playsinline preload="none" poster="${poster}"
        aria-label="${t('Подаване на сигнал през ChatGPT', 'Filing a report in ChatGPT')}" aria-describedby="story-text">
        <source src="${film}.mp4${revision}" type="video/mp4">
        <source src="${film}.webm${revision}" type="video/webm">
      </video>
    </template>
    <button class="film" type="button" hidden aria-label="${play}" aria-describedby="story-text"></button>
    <figcaption class="sr-only" id="story-text">${t(
      'Шест измислени разговора показват как се подава сигнал. Първо потребителят избира между ChatGPT и Claude и инсталира eSignal.bg в ChatGPT. Във всеки нов разговор пише @eSignal.bg, избира плъгина от менюто и описва проблема. Асистентът пита за липсващите данни и показва готовия сигнал в чата. След потвърждение го изпраща до Столична община за кола, спряла на пешеходната пътека пред The Mall, до КЗП за подвеждащо намаление или завишена сметка в ресторант, до БАБХ за мухлясали ягоди или до РЗИ за пушене на закрито. При липсваща касова бележка от автосервиз асистентът подготвя сигнала до НАП. Човекът потвърждава, че го е подписал с КЕП и го е подал лично. По желание асистентът следи за отговор.',
      'Six fictional chats show how to report a problem. The user first chooses between ChatGPT and Claude and installs eSignal.bg in ChatGPT. They start each chat by typing @eSignal.bg, choosing the plugin from the menu and describing the problem. The assistant asks for missing details and shows the report in the chat. With approval, it reports a car stopped on a crosswalk outside The Mall to Sofia Municipality, a misleading discount or an overcharge at a restaurant to consumer protection, mouldy berries to food safety or indoor smoking to the health inspectorate. For a missing garage receipt, the assistant prepares the report for the revenue agency. The user confirms they signed it with a qualified electronic signature and filed it themselves. The assistant checks for replies on request.')}</figcaption>
  </figure>`
}

function home({ t, base, statistics, listings, how, stats }) {
  const steps = [
    [stepIcons.chat, t('Опишете случая', 'Describe the issue'),
      t('Разкажете в чата какво се е случило. Асистентът ще попита за подробности и доказателства.',
        'Tell your assistant what happened. It asks for any missing details and evidence.')],
    [stepIcons.send, t('Подайте сигнала', 'Send the report'),
      t('Прегледайте сигнала. Асистентът може да го изпрати, ако приложението и институцията го позволяват.',
        'Review the draft. Your assistant can send it if your app and the authority allow it.')],
    [stepIcons.reply, t('Следете за отговор', 'Check for a reply'),
      t('Запазете входящия номер. Попитайте асистента дали може да ви напомни или да проверява за отговор.',
        'Keep the reference number. Ask if your assistant can set a reminder or check for replies.')]
  ]
  const cards = Object.entries(topics).map(([id, value]) => {
    const { title, authority } = t(value.bg, value.en)
    return `<a class="topic ${id}" href="${base}guide/${id}">
      <span class="badge">${topicIcons[id]}</span>
      <span><strong>${escape(title)}</strong><small>${escape(authority)}</small></span>
      ${icon(ChevronRight, 17)}</a>`
  })
  const format = new Intl.NumberFormat(t('bg-BG', 'en-GB'))
  return `<section class="sky"><div class="intro wrap">
    <div class="introtext">
      <p class="hosts">${t('Безплатен плъгин', 'Free plugin')} <i></i>
        <a href="${base}install#codex">${t('Добавете в Codex', 'Install in Codex')} ${icon(ChevronRight, 15)}</a></p>
      <h1>${t('Подайте сигнал <br>за <em>нередност.</em>', 'Report a problem <br>in <em>Bulgaria.</em>')}</h1>
      <p class="lead">${t('С eSignal.bg вашият AI асистент може да подаде сигнала до', 'With eSignal.bg, your AI assistant can send a report to')}
        <a href="#topics">${t('правилната институция', 'the right authority')}</a>
        ${t('в България и да следи за отговор.', 'and check for a reply.')}</p>
      <div class="actions">
        <a class="button primary" href="${listings.chatgpt || base + 'install#chatgpt'}">
          <img class="openai" src="/openai-white.svg" width="38" height="38" alt=""> ${t('За ChatGPT', 'For ChatGPT')}</a>
        <a class="button" href="${listings.claude || base + 'install#claude'}">
          ${claudeMark} ${t('За Claude', 'For Claude')}</a>
      </div>
      <a class="safe" href="${base}privacy">${icon(LockKeyhole, 16)}
        ${t('Сайтът не пази копия на сигналите ви.', 'This site keeps no copies of your reports.')}</a>
    </div>
    ${story(t)}
  </div></section>
  <section class="wrap" id="topics">
    <div class="ask"><h2>${t('За какво искате да подадете сигнал?', 'What would you like to report?')}</h2>
      <p>${t('Изберете тема, за да видите към кого да се обърнете.', 'Choose a topic to find the right authority.')}</p></div>
    <div class="topics">${cards.join('')}</div>
  </section>
  <section class="wrap" id="how">
    <h2>${how}</h2>
    <div class="steps">${steps.map(([shape, label, detail]) =>
      `<div class="step"><span class="badge">${shape}</span><div><h3>${label}</h3><p>${detail}</p></div></div>`).join('')}</div>
  </section>
  <section class="wrap${statistics.submitted >= 1000 ? ' large-totals' : ''}" id="stats" aria-label="${stats}">
    <div><h2>${t('Сигнали в числа', 'Community totals')}</h2>
      <p>${t('Данните са споделени по желание и не са проверени.',
        'People choose whether to share a count. The totals are unverified.')}</p></div>
    <div class="metric">${icon(Send, 24)}<b>${format.format(statistics.submitted)}</b>
      <span>${t('Изпратени сигнали', 'Reports sent')}</span></div>
    <div class="metric">${icon(BadgeCheck, 26)}<b>${format.format(statistics.receipts)}</b>
      <span>${t('Получени потвърждения', 'Receipts received')}</span></div>
  </section>`
}

function copyBox(text, t) {
  return `<div class="copybox"><code>${escape(text)}</code>
    <button class="button copy" type="button" hidden>${icon(Copy, 17)}<span aria-live="polite">${t('Копирай', 'Copy')}</span></button></div>`
}

function sectionStart({ t, base, topicId, topic, title, topicsLabel }) {
  const offset = topic ? (Object.keys(topics).indexOf(topicId) + 1) * 3 : 0
  const images = scenes.slice(offset).concat(scenes.slice(0, offset))
  const heading = topic ? title.replace(escape(topic.authority), `<em>${escape(topic.authority)}</em>`)
    : t('Добавете <em>eSignal.bg</em>', 'Add <em>eSignal.bg</em>')
  const description = topic ? escape(topic.summary)
    : t('Безплатният плъгин помага да подадете сигнал в България. Връзката чрез MCP е само за справки и статистика.', 'The free plugin helps you file reports in Bulgaria. The MCP connection is for guides and statistics only.')
  return `<div class="page-top">
    <div>
      <a class="back" href="${base}${topic ? '#topics' : ''}">${icon(ArrowLeft, 18)} ${topic ? topicsLabel : t('Начало', 'Home')}</a>
      <div class="page-heading">
        ${topic ? `<span class="badge ${topicId}">${topicIcons[topicId]}</span>` : ''}
        <div><h1>${heading}</h1><p class="lead">${description}</p></div>
      </div>
    </div>
    <div class="city" aria-hidden="true" data-scenes="${images.join(' ')}">
      <svg class="skeleton" aria-hidden="true" viewBox="0 0 600 400">
        <path d="M56 324V189l55-46 55 46v135h40V166a58 58 0 0 1 116 0v158h41V203l73-48 73 48v121Z"/>
        <path fill="#cfe4dc" d="M61 323v-64l72-53 72 53v64h54v-72a56 56 0 0 1 112 0v72h169v21H61Z"/>
        <circle cx="480" cy="270" r="57" fill="#cfe4dc"/>
        <rect x="40" y="320" width="520" height="22" rx="11"/>
      </svg>
      <img class="scene" src="${images[0]}" width="1280" height="854" fetchpriority="high" alt="">
      <svg class="trail" viewBox="0 0 1536 1024" fill="none">
        <path d="M170 300 C212 158 490 260 590 121 C667 14 441 29 475 137 C512 252 718 254 897 199"
          stroke="#26997f" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 23"/>
      </svg>
      <img class="swallow" src="/swallow.webp" width="256" height="256" alt="">
    </div>
  </div>`
}

const relatedTopics = {
  parking: ['driving'],
  driving: ['parking'],
  consumer: ['tax', 'food', 'competition'],
  tax: ['consumer'],
  competition: ['consumer'],
  health: ['food'],
  food: ['health', 'consumer']
}

function guide({ topicId, topic, t, base }) {
  const consumer = topicId === 'consumer'
  const unsure = topicId === 'unsure'
  const directions = {
    parking: t('Изберете града. Ако го няма в списъка, проверете сайта на местната община.',
      'Choose the municipality. If it is missing, check its website for local reporting options.'),
    driving: t('За София-град се обърнете към СДВР. За Софийска област потърсете ОДМВР София.',
      'Use Sofia city police for the city and Sofia Province police for the surrounding region.'),
    consumer: t('Подайте жалбата през профила си в сайта на КЗП или в офис на комисията. Посочете какво искате да провери КЗП.',
      'Sign in on the KZP website or visit an office. Say what you want the commission to check.'),
    tax: t('Асистентът може да подготви текста. Подайте сигнала сами на телефона или на някой от адресите, посочени от НАП.',
      'Your assistant can draft the report. File it yourself using the phone number or one of the addresses listed by the NRA.'),
    competition: t('Можете да посочите името си или да останете анонимни. Ако изберете анонимен сигнал, следвайте лично указанията на КЗК.',
      'Choose a named or anonymous tip. Follow the CPC instructions yourself for anonymous tips.'),
    health: t('Изберете инспекцията по адреса на обекта. За жалби на пациенти вижте отделните указания.',
      'Choose the inspectorate for the venue. See the separate guide for patient complaints.'),
    food: t('Проверете коя дирекция отговаря за адреса на обекта и я изберете във формуляра.',
      'Find the office for the shop or restaurant and choose it on the form.'),
    unsure: t('Изберете най-близката тема, за да видите къде да подадете сигнал.',
      'Choose the closest topic to see where to report it.')
  }
  const link = ({ url, label }, primary = false) =>
    `<a${primary ? ' class="button primary"' : ''} href="${escape(url)}" rel="noreferrer">${escape(label)} ${icon(ArrowUpRight, 18)}</a>`
  const follow = topic.links.find(item => item.url === urls.consumerFollowUp)
  const primary = topicId === 'parking' ? null : topic.links[0]
  const issues = {
    parking: t('Неправилно паркиране', 'Illegal parking'),
    driving: t('Опасно шофиране', 'Unsafe driving'),
    consumer: t('Подвеждаща оферта', 'Misleading offer'),
    tax: t('Неиздаден касов бон', 'Missing receipt'),
    competition: t('Уговорени цени', 'Price fixing'),
    health: t('Пушене на закрито', 'Indoor smoking'),
    food: t('Развалена храна', 'Spoiled food')
  }
  const guideLink = id => {
    const { title, authority } = t(topics[id].bg, topics[id].en)
    return `<a href="${base}guide/${id}">${escape(unsure ? title : issues[id])} · ${escape(authority)} ${icon(ChevronRight, 17)}</a>`
  }
  const choices = unsure
    ? Object.keys(topics).filter(id => id !== 'unsure').map(guideLink)
    : topic.links.filter(item => item !== primary && item !== follow).map(item => link(item))
  const note = consumer ? t('Скрийте данните на банковата си карта.', 'Hide your payment card details.') : topic.note
  let next = t('Ако получите входящ номер, запазете го. С него можете да попитате институцията за хода на сигнала.',
    'Keep any reference number. Use it to ask the authority for an update.')
  if (consumer) next = t('Запазете входящия номер на жалбата.', 'Keep your complaint reference number.')
  if (topicId === 'competition') next = t('За анонимен сигнал проверявайте отговора лично. Не споделяйте номера и паролата в чата.',
    'For anonymous tips, check for replies yourself. Keep the message ID and password out of chat.')
  if (unsure) next = t('Ако все още се колебаете, опишете случая в чата без лични данни.',
    'If you are still unsure, describe the issue in chat without personal details.')
  return `<div class="guide-grid">
    <section class="panel">
      <h2><span aria-hidden="true">1</span> ${t('Подготовка', 'Prepare')}</h2>
      <ul class="checklist">${topic.requirements.map((text, index) => {
        const [shape, bg, en] = checklist[topicId][index]
        return `<li>${icon(shape, 22)}<div><h3>${t(bg, en)}</h3><p>${escape(text)}</p></div></li>`
      }).join('')}</ul>
      <p class="notice">${icon(consumer ? LockKeyhole : Info, 18)}${escape(note)}</p>
    </section>
    <section class="panel">
      <h2><span aria-hidden="true">2</span> ${unsure ? t('Избор на тема', 'Choose a topic') : t('Подаване', 'File')}</h2>
      <h3>${consumer ? t('Онлайн или на място', 'Online or in person') : escape(topic.authority)}</h3>
      <p>${directions[topicId]}</p>
      ${primary ? link(primary, true) : ''}
      <div class="links">${choices.join('')}</div>
      <a class="ai-link" href="${base}install">${icon(Sparkles, 19)} ${consumer
        ? t('Подгответе жалбата с AI', 'Prepare a complaint with AI')
        : t('Помощ от AI асистент', 'Get help from your AI assistant')} ${icon(ArrowRight, 17)}</a>
    </section>
  </div>
  <section class="follow">
    <h2><span aria-hidden="true">3</span> ${unsure ? t('Следваща стъпка', 'Next step') : t('Проследяване', 'Follow up')}</h2>
    <p>${next}</p>${follow ? link(follow) : ''}
  </section>
  ${consumer ? `<p class="small">${t('Подаването на жалба не гарантира, че ще получите парите си обратно.',
    'A complaint does not guarantee a refund.')}</p>` : ''}
  ${unsure ? '' : `<nav class="inline resources" aria-label="${t('Свързани теми', 'Related topics')}">
    ${relatedTopics[topicId].map(guideLink).join('')}
  </nav>`}`
}

function installation({ t, publicURL, base, demoAvailable, listings }) {
  function packageLink(platform, zip) {
    const listing = listings[platform]
    if (listing) {
      return `<a class="button primary" href="${listing}">${t('Отворете в каталога', 'Open in the directory')} ${icon(ArrowUpRight)}</a>`
    }
    const file = `esignal-bg-${zip}-${release}.zip`
    return `<a class="button primary" href="${repo}/releases/download/v${release}/${file}">${icon(Download)}
      ${t('Изтеглете плъгина', 'Download plugin')} (ZIP)</a>`
  }
  const apps = [
    ['chatgpt', 'ChatGPT', t('През браузъра', 'On the web'), chatgptMark],
    ['claude', 'Claude', t('Чат и Cowork', 'Chat and Cowork'), claudeMark],
    ['codex', 'Codex', t('През терминала', 'In a terminal'), icon(SquareTerminal, 25)],
    ['claude-code', 'Claude Code', t('С две команди', 'Two commands'), icon(CodeXml, 25)],
    ['mcp', 'MCP', t('Справки и статистика', 'Guides and totals'), icon(Cable, 25)]
  ]
  const badge = (id, mark) => `<span class="app-icon ${id}">${mark}</span>`
  const menu = apps.map(([id, name, hint, mark]) =>
    `<a href="#${id}">${badge(id, mark)}<span><strong>${name}</strong><small>${hint}</small></span>
       ${icon(ChevronRight, 18)}${icon(Check, 18)}</a>`)
  const help = `<p class="hint">${icon(Info, 18)}<span>${t('Не виждате тази опция?', 'Missing this option?')}
    <a href="#mcp">${t('Ползвайте MCP за справки.', 'Use MCP for guides.')}</a></span></p>`
  const instructions = {
    chatgpt: `<ol>${listings.chatgpt
      ? `<li>${t('Отворете eSignal.bg в каталога на ChatGPT.', 'Open eSignal.bg in the ChatGPT directory.')}</li>
         <li>${t('Инсталирайте плъгина и следвайте указанията в ChatGPT.', 'Install the plugin and follow the steps in ChatGPT.')}</li>`
      : `<li>${t('Изтеглете ZIP файла. Нужно е разрешение за качване на плъгини в ChatGPT.', 'Download the ZIP file. You need permission to upload plugins in ChatGPT.')}</li>
         <li>${t('В <b>Admin console</b> изберете работното си пространство и отворете <b>Plugins</b>.',
           'In <b>Admin console</b>, choose your workspace and open <b>Plugins</b>.')}</li>
         <li>${t('Изберете <b>Add</b>, после <b>Upload plugin</b> и качете файла.',
           'Select <b>Add</b>, then <b>Upload plugin</b> and upload the file.')}</li>`}
       <li>${t('В нов чат напишете <b>@eSignal.bg</b> и изберете плъгина от менюто.',
         'In a new chat, type <b>@eSignal.bg</b> and select the plugin from the menu.')}</li></ol>
      <div class="inline">${packageLink('chatgpt', 'openai')}
        <a href="https://chatgpt.com/plugins">${t('Към ChatGPT', 'Open ChatGPT')} ${icon(ArrowUpRight, 17)}</a></div>
      ${help}`,
    claude: `<ol>${listings.claude
      ? `<li>${t('Отворете eSignal.bg в каталога на Claude.', 'Open eSignal.bg in the Claude directory.')}</li>
         <li>${t('Изберете <b>Add</b>. В тази версия вие прикачвате файловете и пазите входящия номер.',
           'Select <b>Add</b>. In this edition, you attach files and keep the case number yourself.')}</li>`
      : `<li>${t('Изтеглете пълната версия от GitHub като ZIP файл.', 'Download the full plugin from GitHub as a ZIP file.')}</li>
         <li>${t('В Claude отворете <b>Customize</b>, после <b>Plugins</b>.',
           'In Claude, open <b>Customize</b>, then <b>Plugins</b>.')}</li>
         <li>${t('Изберете опцията за качване на плъгин и добавете ZIP файла.',
           'Choose the option to upload a plugin and select the ZIP file.')}</li>`}</ol>
      <div class="inline">${packageLink('claude', 'claude')}
        <a href="https://claude.ai/customize">${t('Към Claude', 'Open Claude')} ${icon(ArrowUpRight, 17)}</a></div>
      <p class="hint">${icon(Info, 18)}<span>${t('За да запазите данните си на компютъра, използвайте пълната версия в',
        'For a local profile on your computer, use the full edition in')} <a href="#claude-code">Claude Code</a>.</span></p>`,
    codex: `<p>${t('Отворете терминала и изпълнете командите една по една.',
      'Open a terminal and run these commands one at a time.')}</p>
      ${copyBox('codex plugin marketplace add DYanis/esignal-bg', t)}
      ${copyBox('codex plugin add esignal-bg@esignal', t)}
      ${demoAvailable ? `<p class="inline"><a href="/demo.webm">${icon(Video)} ${t('Вижте как работи в Codex', 'Watch a Codex demo with sample data')} (WebM)</a></p>` : ''}`,
    'claude-code': `<p>${t('Въведете командите една по една в Claude Code.',
      'Enter these commands one at a time in Claude Code.')}</p>
      ${copyBox('/plugin marketplace add DYanis/esignal-bg', t)}
      ${copyBox('/plugin install esignal-bg@esignal', t)}`,
    mcp: `<p>${t('Връзката чрез MCP дава достъп до указанията и статистиката на eSignal.bg. Чрез нея не можете да подавате сигнали или да четете лични файлове.',
      'MCP connects your chat to eSignal.bg guides and statistics. The connection cannot file reports or read your files.')}</p>
      <ol>
        <li>${t('В <a href="https://chatgpt.com/plugins">ChatGPT Plugins</a> изберете <b>+</b> и <b>Add custom MCP server</b> или отворете настройките за връзки в приложението си.',
          'In <a href="https://chatgpt.com/plugins">ChatGPT Plugins</a> choose <b>+</b> and <b>Add custom MCP server</b>, or open your app’s connector settings.')}</li>
        <li>${t('Добавете този адрес. Не ви трябва нито профил в eSignal.bg, нито ключ.',
          'Add this address. You do not need an eSignal.bg account or key.')}</li>
      </ol>
      ${copyBox(publicURL + '/mcp', t)}
      <div class="inline">
        <a href="https://claude.ai/directory/esignal-bg">${t('Добавете връзката в Claude', 'Add the Claude connector')} ${icon(ArrowUpRight, 17)}</a>
        <a href="https://developers.openai.com/plugins/deploy/connect-chatgpt">${t('Помощ за ChatGPT', 'ChatGPT help')} ${icon(ArrowUpRight, 17)}</a>
        <a href="https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp">${t('Помощ за Claude', 'Claude help')} ${icon(ArrowUpRight, 17)}</a>
      </div>
      <p class="hint">${icon(Info, 18)}<span>${t('Не изпращайте лични данни към сървъра. След подаване можете да включите сигнала в общата статистика. Това е по избор и не може да се отмени.',
        'Keep personal details out of server requests. After a successful filing, you can choose to add a count. This cannot be undone.')}</span></p>`
  }
  return `<div class="setup">
    <nav class="app-menu" aria-label="${t('Приложения', 'Apps')}">
      <span>${t('Приложения', 'Apps')}</span>
      <button type="button" aria-controls="app-list" aria-expanded="false" hidden>
        <span></span>${t('Смяна', 'Change')} ${icon(ChevronDown, 18)}</button>
      <div id="app-list">${menu.join('')}</div>
    </nav>
    <div class="panel instructions">
      ${apps.map(([id, name,, mark]) => `<section id="${id}">
        <h2 tabindex="-1">${badge(id, mark)}${id === 'mcp' ? t('Връзка чрез MCP', 'Connect with MCP') : t('Настройка в ', 'Set up in ') + name}</h2>
        ${instructions[id]}
      </section>`).join('')}
      <section class="next">
        <h2>${icon(MessagesSquare, 23)} ${t('След инсталацията', 'After setup')}</h2>
        <p data-plugin>${t('Отворете нов чат с плъгина и опишете нередността. С ваше разрешение асистентът може да подаде сигнала чрез формуляр или по имейл. Ако трябва да го подадете лично, ще получите готов текст.',
          'Describe the problem in a new chat with the plugin. With your permission, your assistant can use a supported form or email to file the report. If you need to file it yourself, you get a draft.')}</p>
        <p data-connector>${t('С MCP можете да попитате коя институция отговаря за случая и какви документи са нужни.',
          'With MCP, ask which authority handles the issue and what documents you need.')}</p>
        <a class="button" href="${base}#topics">${icon(LayoutGrid, 17)} ${t('Вижте видовете сигнали', 'Browse report types')}</a>
        <p class="hint">${icon(LockKeyhole, 17)}${t('Не споделяйте пароли или кодове за вход в чата.', 'Keep passwords and login codes out of chat.')}</p>
      </section>
    </div>
  </div>
  <div class="inline resources">
    <a href="${base}support">${icon(LifeBuoy, 18)} ${t('Помощ', 'Help')}</a>
    <a href="${repo}/tree/main/plugins/esignal-bg">${icon(BookOpen, 18)} ${t('Подробни указания', 'Full instructions')}</a>
  </div>`
}

function support({ t, base, contactEnabled }) {
  return `<p class="lead">${t('Тук можете да пишете на DYanis за сайта или плъгина. За сигнал до институция изберете тема от началната страница.',
    'Contact DYanis about the site or plugin. This page cannot send a report to an authority.')}</p>
    <p class="notice">${t('Не изпращайте тук сигнали, снимки, ЕГН, здравни данни, адреси или входящи номера.',
      'Leave out reports, photos, ID numbers, health details, addresses and case numbers.')}</p>
    ${contactEnabled ? `<form id="feedback" class="panel" method="post" action="/contact">
      <label>${t('Имейл за отговор (по желание)', 'Reply email (optional)')}
        <input type="email" name="reply" maxlength="254" autocomplete="email"></label>
      <label>${t('Съобщение за сайта или плъгина', 'Message about the site or plugin')}
        <textarea name="message" rows="5" maxlength="2000" required></textarea></label>
      <label hidden>Website<input name="website" type="text" autocomplete="off" tabindex="-1"></label>
      <label class="consent"><input type="checkbox" name="consent" required>
        <span>${t('Съгласявам се Resend да изпрати съобщението ми до пощата на DYanis в Gmail за целите на поддръжката. Ако посоча имейл за отговор, той също ще бъде изпратен.',
          'I agree to send my message and any reply address through Resend to the Gmail inbox of DYanis for support.')}
        <a href="${base}privacy">${t('Поверителност', 'Privacy')}</a></span></label>
      <button class="button primary" type="submit" disabled>${t('Изпрати съобщение', 'Send message')}</button>
      <p role="status"></p>
      <noscript>${t('За тази форма е нужен JavaScript.', 'This form needs JavaScript.')}</noscript>
    </form>` : `<p>${t('Формата за контакт временно не е достъпна.', 'The contact form is temporarily unavailable.')}</p>`}
    <p>${t('За технически проблеми можете да пишете и в',
      'You can also report a technical issue on')} <a href="${repo}/issues">GitHub Issues</a>.
      ${t('Публикациите са видими за всички. Не споделяйте лични данни.', 'Posts are public. Keep personal details out.')}</p>`
}

function searchData({ publicURL, base, canonical, language, name, description, heading, topic }) {
  const site = {
    '@type': 'WebSite', '@id': publicURL + '/#website', url: publicURL + '/',
    name: 'eSignal.bg', inLanguage: languages, creator: { '@type': 'Person', name: 'DYanis' }
  }
  const page = {
    '@type': 'WebPage', '@id': canonical, url: canonical, name, description, inLanguage: language,
    isPartOf: { '@id': site['@id'] }
  }
  if (canonical !== publicURL + base) {
    page.breadcrumb = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: site.name, item: publicURL + base },
        { '@type': 'ListItem', position: 2, name: heading, item: canonical }
      ]
    }
  }
  if (topic?.links.length) {
    page.citation = topic.links.map(({ url, label }) => ({ '@type': 'WebPage', url, name: label }))
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [site, page] }).replaceAll('<', '\\u003c')
}

export function renderPage({ language, page, publicURL, statistics, contactEnabled, demoAvailable, listings = {} }) {
  const t = (bg, en) => language === 'bg' ? bg : en
  const base = '/' + language + '/'
  const topicId = page.startsWith('guide/') ? page.slice(6) : null
  const topic = topicId ? topics[topicId][language] : null
  const install = t('Инсталиране', 'Install')
  const how = t('Как работи', 'How it works')
  const stats = t('Статистика', 'Statistics')
  const topicsLabel = t('Видове сигнали', 'Report types')
  const labels = {
    '': t('Сигнал за нередност в България с AI', 'Report a problem in Bulgaria with AI'),
    install, support: t('Контакт', 'Support'), privacy: t('Поверителност', 'Privacy'), terms: t('Условия', 'Terms')
  }
  const descriptions = {
    '': t('С безплатния плъгин eSignal.bg за ChatGPT, Codex и Claude можете да намерите правилната институция в България, да подадете сигнал и да следите за отговор.',
      'Use the free eSignal.bg plugin for ChatGPT, Codex and Claude to find the right authority in Bulgaria, file a report and check for a reply.'),
    install: t('Добавете безплатния плъгин eSignal.bg в ChatGPT, Codex или Claude. Вижте стъпките за вашето приложение или използвайте MCP за справки.',
      'Set up the free eSignal.bg plugin in ChatGPT, Codex or Claude. Follow the steps for your app or connect to MCP for guides.'),
    support: t('Свържете се с DYanis за проблем с плъгина или сайта. Не изпращайте тук сигнали до институции или лични документи.',
      'Contact DYanis for help with the plugin or website. Keep reports for public offices and personal documents out of support messages.'),
    privacy: t('Вижте как да управлявате личния си профил, историята и напомнянията и какво се споделя при доброволно участие в статистиката.',
      'Learn where the plugin saves your profile, case history and reminders, how to remove them and what the optional statistics include.'),
    terms: t('Как да използвате eSignal.bg за подготовка на сигнал, какво да проверите преди подаване и кога е нужно вашето одобрение.',
      'Read how to use eSignal.bg to prepare a report, what to check before you file and when your approval is needed.')
  }
  const heading = topic?.heading || {
    install: t('Добавете eSignal.bg', 'Add eSignal.bg'),
    support: t('Помощ за сайта и плъгина', 'Website and plugin support'),
    terms: t('Условия за ползване', 'Terms of use')
  }[page] || labels[page]
  const title = escape(heading)
  const pageName = {
    install: t('Инсталиране в ChatGPT, Codex и Claude', 'Install in ChatGPT, Codex and Claude'),
    parking: t('Сигнал за неправилно паркиране до общината', 'Report illegal parking in Bulgaria'),
    driving: t('Сигнал за опасно шофиране до Пътна полиция', 'Report unsafe driving in Bulgaria'),
    consumer: t('Как да подадете жалба до КЗП срещу търговец', 'File a consumer complaint in Bulgaria (KZP)'),
    tax: t('Сигнал до НАП за неиздаден касов бон или осигуровки', 'Missing receipts or unpaid social insurance in Bulgaria'),
    competition: t('Сигнал до КЗК за уговорени цени, с име или анонимно', 'Report price fixing in Bulgaria (CPC)'),
    health: t('Сигнал до РЗИ за пушене на закрито или лоша хигиена', 'Report indoor smoking or poor hygiene in Bulgaria (RHI)'),
    food: t('Сигнал до БАБХ за опасна или развалена храна', 'Report unsafe food in Bulgaria (BFSA)'),
    unsure: t('Къде да подам сигнал за нередност в България?', 'Where do I report a problem in Bulgaria?')
  }[topicId || page] || heading
  const pageTitle = escape(pageName)
  const summary = topic?.summary || descriptions[page]
  const description = escape(summary)
  const canonical = publicURL + base + page
  const links = languages.map(code => `<link rel="alternate" hreflang="${code}" href="${publicURL}/${code}/${page}">`)
  const switches = languages.map(code => {
    const name = code === 'bg' ? 'Български' : 'English'
    const short = code === 'bg' ? 'БГ' : 'EN'
    return `<a href="/${code}/${page}" lang="${code}" hreflang="${code}" data-language="${code}"
       title="${name}" aria-label="${short} (${name})"${code === language ? ' aria-current="true"' : ''}>
       <svg width="20" height="13" viewBox="0 0 36 24" aria-hidden="true">${languageFlags[code]}</svg>
       <span>${short}</span>
     </a>`
  })
  const context = { t, base, topicId, topic, title, topicsLabel, publicURL, statistics, listings, contactEnabled, demoAvailable, how, stats }
  let content
  if (!page) {
    content = home(context)
  } else if (topic || page === 'install') {
    content = `<article class="${topic ? 'guide' : 'install'}">${sectionStart(context)}
      ${topic ? guide(context) : installation(context)}</article>`
  } else {
    const inner = { support, terms: policies.terms, privacy: policies.privacy }[page](context)
    content = `<article class="article">
      <a class="back" href="${base}">${icon(ArrowLeft, 18)} ${t('Начало', 'Home')}</a>
      <h1>${title}</h1>${inner}</article>`
  }
  const menu = `<a href="${base}#topics">${topicsLabel}</a>
    <a href="${base}#how">${how}</a><a href="${base}#stats">${stats}</a>
    <a class="git" href="${repo}">${icon(GitFork, 17)} GitHub</a>`
  return `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${pageTitle} | eSignal.bg</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${canonical}">
  ${links.join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${page ? publicURL + '/en/' + page : publicURL + '/'}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="eSignal.bg">
  <meta property="og:title" content="${pageTitle} | eSignal.bg">
  <meta property="og:description" content="${description}">
  <meta property="og:locale" content="${t('bg_BG', 'en_GB')}">
  <meta property="og:locale:alternate" content="${t('en_GB', 'bg_BG')}">
  <meta property="og:image" content="${publicURL}${scenes[0]}">
  <meta property="og:image:width" content="1280">
  <meta property="og:image:height" content="854">
  <meta property="og:image:alt" content="${t('Хартиен макет на София с трамвай и Витоша', 'A paper model of Sofia with a tram and Vitosha Mountain')}">
  <script type="application/ld+json">${searchData({ publicURL, base, canonical, language, name: pageName, description: summary, heading, topic })}</script>
  <meta property="og:url" content="${canonical}">
  <meta name="theme-color" content="#f8fcfb">
  <link rel="icon" sizes="any" href="/favicon.ico">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="stylesheet" href="/site.css?v=10">
  <link rel="preload" href="/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  ${language === 'bg' ? '<link rel="preload" href="/manrope-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>' : ''}
  <script defer src="/site.js?v=8"></script>
</head>
<body>
  <a class="skip" href="#main">${t('Към съдържанието', 'Skip to content')}</a>
  <header><div class="wrap">
    <a class="brand" href="${base}" aria-label="eSignal.bg">${swallow}eSignal<span>.bg</span></a>
    <nav class="desktop" aria-label="${t('Основно меню', 'Main menu')}">${menu}</nav>
    <div class="languages" role="group" aria-label="${t('Език', 'Language')}">${switches.join('')}</div>
    <details class="mobile"><summary aria-label="${t('Меню', 'Menu')}">${icon(Menu, 24)}</summary>
      <nav aria-label="${t('Меню за телефон', 'Mobile menu')}">${menu}<a href="${base}install">${install}</a><a href="${base}support">${labels.support}</a></nav>
    </details>
  </div></header>
  <main class="${page ? 'wrap' : 'home'}" id="main">${content}</main>
  <footer><div class="wrap">
    <p>eSignal.bg · ${t('Независим проект на DYanis', 'An independent project by DYanis')}</p>
    <nav aria-label="${t('Още', 'More')}">
      ${['privacy', 'terms', 'support'].map(k => `<a href="${base}${k}">${labels[k]}</a>`).join('')}
      <a href="${repo}">GitHub</a>
    </nav>
  </div></footer>
</body></html>`
}

export function sitemap(origin) {
  const urls = languages.flatMap(code => pages.map(page => `<url><loc>${origin}/${code}/${page}</loc></url>`))
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
}
