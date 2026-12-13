import {
  ArrowLeft, Banknote, Bell, Building2, CalendarClock, CalendarRange, CalendarSync, Camera,
  CarFront, ChevronRight, Contact, Copy, ExternalLink, Eye, EyeOff,
  FileCheck2, Files, FileText, GitFork, Goal, Handshake, Images, LockKeyhole,
  MapPin, Menu, MessageCircle, MessagesSquare, MessageSquareText, Package, Puzzle, ReceiptText,
  ShoppingCart, Sparkles, Store, Tag, TrafficCone, Video
} from 'lucide'
import { topics } from './topics.mjs'
import { topicIcons } from './topic-icons.mjs'
import { swallow } from './swallow.mjs'
import { policies } from './policies.mjs'
import pkg from './package.json' with { type: 'json' }

const repo = 'https://github.com/DYanis/esignal-bg'
const checklistIcons = {
  parking: [MapPin, CalendarClock, TrafficCone, Camera],
  driving: [CalendarClock, MapPin, CarFront, Video],
  consumer: [Store, ShoppingCart, MessagesSquare, Files],
  tax: [Building2, Banknote, CalendarRange, Contact],
  competition: [Building2, Eye, Handshake, FileText, EyeOff],
  health: [MapPin, CalendarSync, Eye, Images],
  food: [Store, Package, Tag, ReceiptText],
  unsure: [MessageSquareText, MapPin, Goal]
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

function home({ t, base, title, statistics, listings, how, stats }) {
  const steps = [
    [MessageSquareText, t('Опишете случилото се', 'Describe what happened'),
      t('Започнете в чата. Асистентът ще попита какво липсва и с какви доказателства разполагате.',
        'Start in chat. Your assistant asks for missing facts and any evidence you have.')],
    [FileCheck2, t('Прегледайте черновата', 'Check the draft'),
      t('Проверете получателя, текста и файловете. Вие решавате дали да изпратите сигнала.',
        'Review the recipient, details and files. You decide whether to send it.')],
    [Bell, t('Следете отговора', 'Follow up'),
      t('Запазете входящия номер при вас и изберете кога да получите напомняне.',
        'Save the reference number in your own files and choose when to get a reminder.')]
  ]
  const cards = Object.entries(topics).map(([id, value]) => {
    const { title, authority } = t(value.bg, value.en)
    return `<a class="topic ${id}" href="${base}guide/${id}">
      <span class="badge">${topicIcons[id]}</span>
      <span><strong>${escape(title)}</strong><small>${escape(authority)}</small></span>
      ${icon(ChevronRight, 17)}</a>`
  })
  const format = new Intl.NumberFormat(t('bg-BG', 'en-GB'))
  return `<section class="intro">
    <div class="introtext">
      <p class="hosts">${t('Безплатен плъгин', 'Free plugin')} <i></i>
        <a href="${base}install#codex">${t('Инсталирай в Codex', 'Install in Codex')} ${icon(ChevronRight, 15)}</a></p>
      <h1>${title}</h1>
      <p class="lead"><a href="#topics">${t('Открийте точната институция', 'Find the right authority')}</a>
        ${t('и подгответе сигнал в чата. Прегледайте всичко преди изпращане.',
          'and prepare a report in chat. You review every detail before it goes out.')}</p>
      <div class="actions">
        <a class="button primary" href="${listings.chatgpt || base + 'install#chatgpt'}">
          ${icon(MessageCircle, 20)} ${t('За ChatGPT', 'For ChatGPT')}</a>
        <a class="button" href="${listings.claude || base + 'install#claude'}">
          ${icon(Sparkles, 20)} ${t('За Claude', 'For Claude')}</a>
      </div>
      <a class="safe" href="${base}privacy">${icon(LockKeyhole, 16)}
        ${t('Сайтът не пази копия на сигналите ви.', 'This site keeps no copies of your reports.')}</a>
    </div>
    <div class="city" aria-hidden="true" data-scenes="${scenes.join(' ')}">
      <img class="scene" src="${scenes[0]}" width="1280" height="854" fetchpriority="high" alt="">
      <svg class="trail" viewBox="0 0 1536 1024" fill="none">
        <path d="M170 300 C212 158 490 260 590 121 C667 14 441 29 475 137 C512 252 718 254 897 199"
          stroke="#26997f" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 23"/>
      </svg>
      <img class="swallow" src="/swallow.webp" width="256" height="256" alt="">
    </div>
  </section>
  <section id="topics">
    <div class="ask"><h2>${t('За какво искате да подадете сигнал?', 'What would you like to report?')}</h2>
      <p>${t('Изберете тема, за да видите къде да го изпратите.', 'Choose a topic to see where to send it.')}</p></div>
    <div class="topics">${cards.join('')}</div>
  </section>
  <section id="how">
    <h2>${how}</h2>
    <div class="steps">${steps.map(([shape, label, detail]) =>
      `<div class="step">${icon(shape, 26)}<div><h3>${label}</h3><p>${detail}</p></div></div>`).join('')}</div>
  </section>
  <section id="stats" aria-label="${stats}">
    <div><h2>${t('Данни от общността', 'Community statistics')}</h2>
      <p>${t('Споделянето е по избор. Данните са от потребители.', 'People share these counts by choice. We cannot verify them.')}</p></div>
    <div class="metric"><b>${format.format(statistics.submitted)}</b>${t('Изпратени сигнали', 'Reports sent')}</div>
    <div class="metric"><b>${format.format(statistics.receipts)}</b>${t('Потвърждения', 'Receipts confirmed')}</div>
  </section>`
}

function copyBox(text, t) {
  return `<div class="copybox"><code>${escape(text)}</code>
    <button class="button copy" type="button" hidden>${icon(Copy, 17)}<span aria-live="polite">${t('Копирай', 'Copy')}</span></button></div>`
}

function guide({ topicId, topic, t, base, install }) {
  const links = topic.links.map(link =>
    `<a href="${escape(link.url)}" rel="noreferrer">${escape(link.label)} ${icon(ExternalLink, 17)}</a>`)
  const choices = topicId === 'unsure'
    ? Object.entries(topics).filter(([id]) => id !== 'unsure').map(([id, value]) => {
        const { heading } = t(value.bg, value.en)
        return `<a href="${base}guide/${id}">${escape(heading)} ${icon(ChevronRight, 17)}</a>`
      })
    : []
  return `<p class="lead">${escape(topic.summary)}</p>
    <div class="guide-grid">
      <section>
        <h2>${t('Какво да подготвите', 'What to prepare')}</h2>
        <ul class="checklist">${topic.requirements.map((text, index) =>
          `<li>${icon(checklistIcons[topicId][index])}${escape(text)}</li>`).join('')}</ul>
        <p class="notice">${escape(topic.note)}</p>
      </section>
      <section class="panel">
        <h2>${t('Започнете в чата', 'Start in chat')}</h2>
        ${copyBox(topic.prompt, t)}
        <a class="button primary" href="${base}install">${icon(Puzzle, 19)} ${install}</a>
      </section>
    </div>
    ${links.length ? `<section class="links"><h2>${t('Официални страници', 'Official pages')}</h2>${links.join('')}</section>` : ''}
    ${choices.length ? `<section class="links"><h2>${t('Изберете според случая', 'Choose a guide')}</h2>${choices.join('')}</section>` : ''}
    <p class="small">${t('Проверете актуалните условия на институцията преди подаване. При непосредствена опасност се обадете на 112.',
      'Check the latest requirements with the authority before filing. Call 112 in immediate danger.')}</p>`
}

function installation({ t, publicURL, base, demoAvailable, listings }) {
  const packageLink = (platform, zip) => {
    const listing = listings[platform]
    if (listing) {
      return `<a href="${listing}">${t('Отвори в каталога', 'Open in the directory')} ${icon(ExternalLink, 15)}</a>`
    }
    const file = `esignal-bg-${zip}-${release}.zip`
    const label = platform === 'claude'
      ? t('Изтегли пълната версия от GitHub', 'Download the full GitHub edition')
      : t('Изтегли плъгина', 'Download the plugin')
    return `<a href="${repo}/releases/download/v${release}/${file}">${label} (ZIP)</a>`
  }
  return `<p class="lead">${t(
    'Изберете къде искате да ползвате eSignal.bg. Достъпните функции зависят от приложението и настройките ви.',
    'Choose where to use eSignal.bg. Available features depend on your app and its settings.')}</p>
    <section id="chatgpt">
      <h2>ChatGPT</h2>
      <p>${packageLink('chatgpt', 'openai')}</p>
      <p>${listings.chatgpt
        ? t('Добавете eSignal.bg от каталога на ChatGPT.', 'Add eSignal.bg from the ChatGPT directory.')
        : t('Ако можете да качвате плъгини, добавете ZIP файла в ChatGPT.',
          'If your workspace allows plugin uploads, add the ZIP in ChatGPT.')}
        ${t('За достъп само до насоките и статистиката отворете', 'For guides and totals only, open')}
        <a href="https://chatgpt.com/plugins">ChatGPT Plugins</a>,
        ${t('изберете „+“, после „Add custom MCP server“ и въведете', 'select “+”, then “Add custom MCP server” and enter')}
        <a href="#mcp">${t('адреса на сървъра', 'the server address')}</a>.</p>
    </section>
    <section id="claude">
      <h2>Claude · Cowork</h2>
      <p>${packageLink('claude', 'claude')}</p>
      <p>${t('В Claude отворете', 'In Claude, open')} <a href="https://claude.ai/customize">Customize</a>,
        ${listings.claude
          ? t('изберете „Plugins“ и добавете eSignal.bg.', 'choose “Plugins” and add eSignal.bg.')
          : t('изберете „Plugins“ и качете ZIP файла.', 'choose “Plugins” and upload the ZIP file.')}</p>
      <p>${t('Във версията за каталога на Claude вие добавяте доказателствата и пазите входящия номер. За автоматично попълване от личен профил използвайте пълната версия от GitHub на свой компютър.',
        'In the Claude directory edition, you attach evidence and keep the case number yourself. To fill in your contact details automatically, use the full GitHub edition on your own computer.')}</p>
      <p><a href="#claude-code">${t('Инсталирай в Claude Code', 'Install in Claude Code')}</a></p>
    </section>
    <section id="mcp">
      <h2>${t('Връзка чрез MCP', 'Connect with MCP')}</h2>
      <p>${t('Ако приложението ви поддържа връзка с външен MCP сървър, добавете този адрес в настройките за приложения или конектори.',
        'If your app accepts a remote MCP server, add this address in your app or connector settings.')}</p>
      ${copyBox(publicURL + '/mcp', t)}
      <p>${t('MCP дава на чата достъп до насоките и общата статистика. За преглед на лични файлове и работа с формуляри са нужни допълнителни функции на приложението.',
        'MCP lets your chat read guides and community totals. Your app needs separate tools to open your files or fill out forms.')}</p>
      <p>${t('Не ви трябват профил в eSignal.bg или ключ. Попитайте къде да съобщите за паркиране в София, какви документи иска КЗП или колко сигнала са споделили потребителите.',
        'No eSignal.bg account or key is needed. Ask where to report parking in Sofia, what evidence KZP needs or how many reports people have chosen to count.')}</p>
      <p>${t('След успешно подаване можете да изберете дали сигналът да се брои в статистиката. Това не може да се отмени. Не изпращайте лични данни към сървъра. Ако няма връзка, ползвайте',
        'After a confirmed filing you can choose to add a count. This cannot be undone. Keep personal details out of server requests. If the connection fails, use the')}
        <a href="${base}#topics">${t('насоките по теми', 'topic guides')}</a>.</p>
      <p class="inline"><a href="https://developers.openai.com/plugins/deploy/connect-chatgpt">ChatGPT ${icon(ExternalLink, 15)}</a>
        <a href="https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp">Claude ${icon(ExternalLink, 15)}</a></p>
    </section>
    <section id="codex">
      <h2>Codex</h2>
      <p>${t('За да инсталирате плъгина от GitHub, изпълнете командите една по една в терминала.',
        'To install the plugin from GitHub, run these commands one at a time in your terminal.')}</p>
      ${copyBox('codex plugin marketplace add DYanis/esignal-bg', t)}
      ${copyBox('codex plugin add esignal-bg@esignal', t)}
      ${demoAvailable ? `<p><a href="/demo.webm">${t('Вижте пример с Codex и тестови данни', 'Watch a Codex demo with sample data')} (WebM)</a></p>` : ''}
    </section>
    <section id="claude-code">
      <h2>Claude Code</h2>
      <p>${t('Въведете двете команди една по една в сесия на Claude Code.',
        'Enter each command in a Claude Code session.')}</p>
      ${copyBox('/plugin marketplace add DYanis/esignal-bg', t)}
      ${copyBox('/plugin install esignal-bg@esignal', t)}
    </section>
    <section>
      <h2>${t('Първи стъпки', 'Try it out')}</h2>
      ${copyBox(t(topics.unsure.bg.prompt, topics.unsure.en.prompt), t)}
      <p>${t('Сървърът не подава сигнали. Ако чатът няма достъп до браузър, отворете официалната страница и подайте лично. Никога не споделяйте пароли или кодове в чата.',
        'The server cannot file a report. If your chat cannot use a browser, open the official form and file it yourself. Keep passwords and login codes out of chat.')}</p>
      <p class="inline"><a href="${base}#topics">${t('Вижте темите', 'Browse topics')}</a>
        <a href="${repo}/tree/main/plugins/esignal-bg">${t('Всички инструкции', 'Full instructions')} ${icon(ExternalLink, 15)}</a></p>
    </section>`
}

function support({ t, base, contactEnabled }) {
  return `<p class="lead">${t('Пишете на DYanis за проблем със сайта или плъгина. Тази страница не изпраща сигнали до институции.',
    'Contact DYanis about the site or plugin. This page cannot send a report to an authority.')}</p>
    <p class="notice">${t('Не включвайте сигнал, снимки, ЕГН, здравни данни, адреси или входящи номера.',
      'Leave out reports, photos, ID numbers, health details, addresses and case numbers.')}</p>
    ${contactEnabled ? `<form id="feedback" class="panel" method="post" action="/contact">
      <label>${t('Имейл за отговор (по желание)', 'Reply email (optional)')}
        <input type="email" name="reply" maxlength="254" autocomplete="email"></label>
      <label>${t('Съобщение за сайта или плъгина', 'Message about the site or plugin')}
        <textarea name="message" rows="5" maxlength="2000" required></textarea></label>
      <label hidden>Website<input name="website" type="text" autocomplete="off" tabindex="-1"></label>
      <label class="consent"><input type="checkbox" name="consent" required>
        <span>${t('Съгласен съм Resend да достави съобщението и посочения имейл до пощата на DYanis в Gmail за целите на поддръжката.',
          'I agree to send my message and any reply address through Resend to the Gmail inbox of DYanis for support.')}
        <a href="${base}privacy">${t('Поверителност', 'Privacy')}</a></span></label>
      <button class="button primary" type="submit" disabled>${t('Изпрати съобщение', 'Send message')}</button>
      <p role="status"></p>
      <noscript>${t('За тази форма е нужен JavaScript.', 'This form needs JavaScript.')}</noscript>
    </form>` : `<p>${t('Формата за контакт временно не е достъпна.', 'The contact form is temporarily unavailable.')}</p>`}
    <p>${t('Можете да опишете и технически проблем публично без лични данни в',
      'You can also describe a technical issue in public without personal details on')} <a href="${repo}/issues">GitHub Issues</a>.</p>`
}

function searchData({ publicURL, base, page, heading }) {
  const data = page ? {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'eSignal.bg', item: publicURL + base },
      { '@type': 'ListItem', position: 2, name: heading, item: publicURL + base + page }
    ]
  } : {
    '@type': 'WebSite', name: 'eSignal.bg', url: publicURL + '/',
    inLanguage: languages, creator: { '@type': 'Person', name: 'DYanis' }
  }
  return JSON.stringify({ '@context': 'https://schema.org', ...data }).replaceAll('<', '\\u003c')
}

export function renderPage({ language, page, publicURL, statistics, contactEnabled, demoAvailable, listings = {} }) {
  const t = (bg, en) => language === 'bg' ? bg : en
  const base = '/' + language + '/'
  const topicId = page.startsWith('guide/') ? page.slice(6) : null
  const topic = topicId ? topics[topicId][language] : null
  const install = t('Вземи плъгина', 'Get the plugin')
  const how = t('Как работи', 'How it works')
  const stats = t('Статистика', 'Statistics')
  const topicsLabel = t('Видове сигнали', 'Report types')
  const labels = {
    '': t('Подайте сигнал в България', 'Report problems in Bulgaria'),
    install, support: t('Контакт', 'Support'), privacy: t('Поверителност', 'Privacy'), terms: t('Условия', 'Terms')
  }
  const descriptions = {
    '': t('Подайте сигнал до общината, Пътна полиция, КЗП, НАП, КЗК, РЗИ или БАБХ. Вижте какво е нужно и подгответе чернова с ChatGPT, Codex или Claude.',
      'Find the right Bulgarian authority for parking, traffic, consumer, tax, competition, health or food problems. Prepare a draft with ChatGPT, Codex or Claude.'),
    install: t('Вижте как да добавите безплатния плъгин eSignal.bg в ChatGPT, Codex или Claude. Сравнете версиите и опитайте с примерен сигнал.',
      'Set up the free eSignal.bg plugin in ChatGPT, Codex or Claude. Compare the editions and try a sample report.'),
    support: t('Свържете се с DYanis за проблем с плъгина или сайта. Не изпращайте тук сигнали до институции или лични документи.',
      'Contact DYanis for help with the plugin or website. Keep reports for public offices and personal documents out of support messages.'),
    privacy: t('Вижте как да управлявате личния си профил, историята и напомнянията и какво се споделя при доброволно участие в статистиката.',
      'Learn where the plugin saves your profile, case history and reminders, how to remove them and what the optional statistics include.'),
    terms: t('Как да използвате eSignal.bg за подготовка на сигнал, какво да проверите преди подаване и кога е нужно вашето одобрение.',
      'Read how to use eSignal.bg to prepare a report, what to check before you file and when your approval is needed.')
  }
  const heading = topic?.heading || {
    install: t('Инсталиране в ChatGPT, Codex и Claude', 'Install in ChatGPT, Codex and Claude'),
    support: t('Техническа помощ за плъгина', 'Plugin support'),
    terms: t('Условия за ползване', 'Terms of use')
  }[page] || labels[page]
  const title = escape(heading)
  const description = escape(topic?.summary || descriptions[page])
  const canonical = publicURL + base + page
  const links = languages.map(code => `<link rel="alternate" hreflang="${code}" href="${publicURL}/${code}/${page}">`)
  const switches = languages.map(code => {
    const name = code === 'bg' ? 'Български' : 'English'
    return `<a href="/${code}/${page}" lang="${code}" hreflang="${code}" data-language="${code}"
       title="${name}" aria-label="${name}"${code === language ? ' aria-current="true"' : ''}>
       <svg width="24" height="16" viewBox="0 0 36 24" aria-hidden="true">${languageFlags[code]}</svg>
     </a>`
  })
  const context = { t, base, topicId, topic, publicURL, statistics, listings, contactEnabled, demoAvailable, install, how, stats }
  let content
  if (!page) {
    content = home({ ...context, title: t('Подайте сигнал <br>в <em>България.</em>', 'Report problems <br>in <em>Bulgaria.</em>') })
  } else {
    const inner = topic ? guide(context) : {
      install: installation, support, terms: policies.terms, privacy: policies.privacy
    }[page](context)
    content = `<article class="${topic ? 'guide' : 'article'}">
      <a class="back" href="${base}${topic ? '#topics' : ''}">${icon(ArrowLeft, 18)} ${topic ? topicsLabel : t('Начало', 'Home')}</a>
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
  <title>${title} | eSignal.bg</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${canonical}">
  ${links.join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${page ? publicURL + '/en/' + page : publicURL + '/'}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="eSignal.bg">
  <meta property="og:title" content="${title} | eSignal.bg">
  <meta property="og:description" content="${description}">
  <meta property="og:locale" content="${t('bg_BG', 'en_GB')}">
  <meta property="og:locale:alternate" content="${t('en_GB', 'bg_BG')}">
  <meta property="og:image" content="${publicURL}${scenes[0]}">
  <meta property="og:image:width" content="1280">
  <meta property="og:image:height" content="854">
  <meta property="og:image:alt" content="${t('Хартиен макет на София с трамвай и Витоша', 'A paper model of Sofia with a tram and Vitosha Mountain')}">
  <script type="application/ld+json">${searchData({ publicURL, base, page, heading })}</script>
  <meta property="og:url" content="${canonical}">
  <meta name="theme-color" content="#f8fcfb">
  <link rel="icon" sizes="any" href="/favicon.ico">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="stylesheet" href="/site.css?v=5">
  <link rel="preload" href="/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  ${language === 'bg' ? '<link rel="preload" href="/manrope-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>' : ''}
  <script defer src="/site.js?v=2"></script>
</head>
<body>
  <a class="skip" href="#main">${t('Към съдържанието', 'Skip to content')}</a>
  <header><div class="wrap">
    <a class="brand" href="${base}" aria-label="eSignal.bg">${swallow}eSignal<span>.bg</span></a>
    <nav class="desktop" aria-label="${t('Основно меню', 'Main menu')}">${menu}</nav>
    <div class="languages" role="group" aria-label="${t('Език', 'Language')}">${switches.join('')}</div>
    <details class="mobile"><summary aria-label="${t('Меню', 'Menu')}">${icon(Menu, 24)}</summary>
      <nav>${menu}<a href="${base}install">${install}</a><a href="${base}support">${labels.support}</a></nav>
    </details>
  </div></header>
  <main class="wrap" id="main">${content}</main>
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
