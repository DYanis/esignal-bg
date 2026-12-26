function privacy({ t, base }) {
  return `<p class="lead">${t('eSignal.bg е личен проект на DYanis. Пазим само обобщена статистика. Сигналите ви остават извън нашата база данни.',
    'eSignal.bg is a personal project by DYanis. Our database holds only totals. We keep no copy of your reports.')}</p>
  <section><h2>${t('Вашите сигнали', 'Your reports')}</h2>
    <p>${t('Сайтът и MCP сървърът не изискват и не пазят сигнала ви, доказателствата или входящия номер. За справка са достатъчни тема и език. Не въвеждайте лични данни в заявките към сървъра.',
      'The site and MCP server do not ask for or store your reports, evidence or reference numbers. Guides need only a topic and language. Keep personal details out of server requests.')}</p>
    <p>${t('С ваше разрешение пълната версия на плъгина може да запази данните ви за контакт, историята на сигналите и напомнянията във файлове на вашето устройство. Можете да поискате от плъгина да изтрие профила или отделен запис. Изтеглените файлове, резервните копия и събитията в календара се изтриват отделно.',
      'With your permission, the full plugin can keep contact details, history and reminders in personal files on your device. You can ask the full plugin to delete your local profile or a case record. Remove downloaded copies, backups and calendar events separately.')}</p>
    <p>${t('Версията за каталога на Claude не пази профил и не чете файловете ви. Вие прикачвате доказателствата и пазите копията си.',
      'The Claude directory edition keeps no profile and does not read your files. You attach evidence and keep your own copies.')}</p>
    <p>${t('Чатът, браузърът, имейл услугата и институцията имат свои правила и може да пазят текста и файловете ви. Някои формуляри записват данните още докато ги попълвате. Прегледайте условията, преди да споделите информация.',
      'Your chat, browser, mail provider and the receiving authority have their own rules. They may keep text and files you give them. Some forms save entries as you type. Check their terms before sharing details.')}</p>
  </section>
  <section><h2>${t('Подпис в PDF', 'Signing a PDF')}</h2>
    <p>${t('Ако институцията приема изображение на подпис, можете да го добавите към един PDF в личния чат. При отваряне на полето сървърът получава темата, езика, случаен код, срок и настройки за изображението. Не ги записва в базата данни. Не получава подписа или документа.',
      'If the office accepts a signature image, a supported private chat can add yours to one PDF. Opening the pad sends the topic, language, random label, expiry and image settings to the server. It does not store them in the database or receive your signature or PDF.')}</p>
    <p>${t('Само с ваше съгласие полето предава подписа в текущия чат. Чатът може да го запази в историята си. Можете да затворите полето или да подпишете на своето устройство. Подписът не се добавя към профила ви. Подаването на сигнала е отделна стъпка.',
      'The pad shares your mark with this chat only with your consent. The chat may keep it in its history. You can close the pad or sign on your device. The plugin never adds the mark to a contact profile. Filing is a separate step.')}</p>
  </section>
  <section><h2>${t('Анонимно броене', 'Anonymous counts')}</h2>
    <p>${t('При прегледа избирате „Изпрати и преброй анонимно“ или „Само изпрати“. Броим само успешно подадени сигнали. Ако вече има потвърждение, броим и него. Анонимността се отнася до статистиката. Институцията може да изисква името ви.',
      'At review, choose “Send and count anonymously” or “Send only”. We count successful submissions and any receipt already available. Only the count is anonymous. The authority may need your name.')}</p>
    <p>${t('Получаваме само избора за броене, резултата, групата на институцията и датата на подаване. Събираме броя на сигналите по институция и ден без град, час, име или входящ номер. Всички общини са в една група. Същото важи за РЗИ и за полицията.',
      'We receive only the choice to count, the outcome, the authority group and the filing date. We add up reports by group and day without a city, time, name or reference number. Municipalities, health inspectorates and police each have one nationwide group.')}</p>
    <p>${t('По-старите версии добавят само към общия брой. Ако потвърждението пристигне по-късно, го броим само по ваше искане, без институция и дата.',
      'Older versions update only the overall totals. We count a later receipt only at your request, without an authority or date.')}</p>
    <p>${t('Показваме само общия брой сигнали и потвърждения. Пазим сборовете безсрочно. Няма списък на отделните сигнали, затова не можем да премахнем отделен принос.',
      'We publish only the overall totals for reports and receipts. We keep the totals indefinitely. We have no list of individual reports, so we cannot undo a single contribution.')}</p>
  </section>
  <section><h2>${t('Език и хостинг', 'Language and hosting')}</h2>
    <p>${t('Ако не сте избрали език, при отваряне на началната страница определяме държавата по IP адреса ви. Правим проверката на нашия сървър. Не записваме адреса в базата данни и не го изпращаме на външна услуга за местоположение. Ако не успеем да определим държавата, използваме езика на браузъра. Когато изберете език, бисквитката esignal_lang пази избора ви за 180 дни. Можете да я изтриете от браузъра.',
      'When you open the home page without a saved language, we check the country of your IP address in server memory. We do not save it in the database or send it to a location provider. We use your browser language as a fallback. If you choose a language, the esignal_lang cookie remembers it for 180 days. You can clear it in your browser.')}</p>
    <p>${t('Когато пуснете видеото на началната страница, браузърът запомня в този раздел номера на следващия клип. Така при следващо посещение виждате друг разговор.',
      'When the home page video plays, your browser saves the next story number in this tab. You see a different conversation when you come back.')}</p>
    <p>${t('Използваме технически данни, за да поддържаме услугата достъпна и да ограничаваме злоупотреби. Това е нашият легитимен интерес. Хостинг доставчикът ни Railway пази отделни технически записи за заявките.',
      'Our legitimate interest is to keep the service available and limit abuse. Our host Railway keeps separate technical request logs.')}
      <a href="https://railway.com/legal/privacy">Railway</a> · <a href="https://github.com/sapics/ip-location-db">IP Location DB</a></p>
  </section>
  <section><h2>${t('Поддръжка и права', 'Support and your choices')}</h2>
    <p>${t('Когато използвате формата за контакт, с ваше съгласие Resend доставя съобщението ви до пощата на DYanis в Gmail. Ако сте посочили имейл за отговор, той се изпраща заедно със съобщението. Пазим писмото толкова дълго, колкото е нужно, за да ви отговорим и да решим проблема. Доставчиците имат собствени срокове за съхранение и могат да обработват данни извън ЕС.',
      'If you consent and send the support form, Resend delivers your message and optional reply address to the Gmail inbox of DYanis. Support mail is kept as long as needed to answer and resolve your request. Providers set their own retention periods and may process data outside the EU.')}
      <a href="https://resend.com/legal/privacy-policy">Resend</a> · <a href="https://policies.google.com/privacy">Google</a></p>
    <p>${t('Можете да се свържете с DYanis, за да поискате достъп до данните си, копие, поправка или изтриване. Можете също да оттеглите съгласието си за бъдещо обработване, да поискате ограничаване на обработването или да възразите срещу него. Имате право да подадете жалба до Комисията за защита на личните данни (КЗЛД).',
      'You can withdraw consent for future use, ask for access, correction, a copy, deletion or a restriction, or object to processing. Contact DYanis about your request. You can also complain to the Bulgarian Commission for Personal Data Protection.')}</p>
    <p class="inline"><a href="${base}support">${t('Контакт с DYanis', 'Contact DYanis')}</a>
      <a href="https://cpdp.bg/">${t('КЗЛД', 'Data protection authority')}</a></p>
  </section>`
}

function terms({ t, base }) {
  return `<p class="lead">${t('eSignal.bg е безплатен и независим проект на DYanis. Не е държавна услуга и не представлява институциите.',
    'eSignal.bg is a free, independent project by DYanis. It is not a government service and does not represent any authority.')}</p>
  <section><h2>${t('Преди подаване', 'Before filing')}</h2>
    <p>${t('При непосредствена опасност се обадете на 112. Тук ще намерите обща информация, която не замества правен съвет. На официалния сайт на институцията проверете до кого да изпратите сигнала, какви са сроковете и изискванията и как да го подпишете.',
      'Call 112 in immediate danger. The guides give general information, not legal advice. Check the recipient, deadlines, requirements and signature rules on the official page.')}</p>
    <p>${t('Използвайте само проверими факти и материали, които имате право да споделите. Не изпращайте неверни сведения, спам или чужди лични данни без основание. Проверете каква част от сигнала може да бъде публична.',
      'Use facts you can check and materials you may share. Do not send false claims, spam or personal details of other people without good reason. Check which parts of your report may be public.')}</p>
  </section>
  <section><h2>${t('Вашето одобрение', 'Your approval')}</h2>
    <p>${t('Плъгинът изпраща сигнала само след като одобрите окончателния текст, получателя и приложенията. Влизайте в профилите си и подписвайте документите лично. Ако не е ясно дали сигналът е изпратен, проверете в институцията, преди да опитате отново.',
      'The plugin sends only after you approve the final text, recipient and attachments. Sign in and sign documents yourself. If the result is unclear, check with the authority before trying again.')}</p>
    <p>${t('Възможностите на плъгина зависят от достъпа на приложението ви до файлове, браузър и напомняния. Не можем да гарантираме, че институцията ще приеме сигнала, че ще отговори или кога ще го направи. Не гарантираме и точността на данните, които потребителите споделят за статистиката.',
      'The plugin depends on your app’s access to files, a browser and reminders. We cannot guarantee acceptance, a reply, timing or the accuracy of voluntary counts.')}</p>
    <p class="inline"><a href="${base}privacy">${t('Поверителност', 'Privacy')}</a>
      <a href="https://github.com/DYanis/esignal-bg/blob/main/LICENSE">${t('Лиценз MIT', 'MIT license')}</a></p>
  </section>
  <section><h2>${t('Снимката пред The Mall', 'The Mall photo')}</h2>
    <p>${t('Сцената с колата е измислена. За нея преработихме две снимки на The Mall I Tsarigradsko, като добавихме кола на пешеходната пътека.',
      'The parking scene is fictional. We adapted two photos by The Mall I Tsarigradsko to add a car on the crossing.')}</p>
    <p>${t('Оригиналните снимки на', 'The original photos of the')}
      <a href="https://commons.wikimedia.org/wiki/File:The_Mall_Management.jpg">${t('входа', 'entrance')}</a> ${t('и', 'and')}
      <a href="https://commons.wikimedia.org/wiki/File:The_Mall_photo,_daylight.jpg">${t('паркинга', 'car park')}</a>
      ${t('и преработената снимка са под лиценз', 'and the adapted photo are available under')}
      <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>
  </section>`
}

export const policies = { privacy, terms }
