function privacy({ t, base }) {
  return `<p class="lead">${t('eSignal BG е личен проект на DYanis. Публичната база съдържа само два брояча.',
    'eSignal BG is a personal project by DYanis. The public service database holds just two totals.')}</p>
  <section><h2>${t('Вашите сигнали', 'Your reports')}</h2>
    <p>${t('Сайтът и MCP сървърът не изискват и не пазят вашия сигнал, доказателства или входящ номер. За насоките са нужни само тема и език. Не въвеждайте лични данни в заявките към сървъра.',
      'The site and MCP server do not ask for or store your reports, evidence or reference numbers. Guides need only a topic and language. Keep personal details out of server requests.')}</p>
    <p>${t('При ваше съгласие пълната версия може да запази контакти, история и напомняния в лични файлове на устройството ви. Можете да поискате изтриване на местния профил или на отделен запис. Изтрийте сами изтеглените копия, резервните копия и събитията в календара.',
      'With your permission, the full plugin can keep contact details, history and reminders in personal files on your device. You can ask the full plugin to delete your local profile or a case record. Remove downloaded copies, backups and calendar events separately.')}</p>
    <p>${t('Версията за каталога на Claude не пази профил и не чете вашите файлове. Вие прилагате доказателствата и пазите копията си.',
      'The Claude directory edition keeps no profile and does not read your files. You attach evidence and keep your own copies.')}</p>
    <p>${t('Чатът, браузърът, пощата и институцията имат свои правила. Те могат да пазят въведения текст и файловете ви. Някои форми записват данни още при попълване. Прегледайте условията им, преди да споделите информация.',
      'Your chat, browser, mail provider and the receiving authority have their own rules. They may keep text and files you give them. Some forms save entries as you type. Check their terms before sharing details.')}</p>
  </section>
  <section><h2>${t('Статистика по избор', 'Optional statistics')}</h2>
    <p>${t('Само с отделно съгласие за всеки случай плъгинът може да увеличи общия брой изпратени сигнали или получени потвърждения. Няма списък на отделните събития. Не можем да свържем брой с човек или да отменим отделно добавяне.',
      'Only if you agree separately for each case can the plugin increase the total of reports sent or receipts received. There is no event list. We cannot tie a count to a person or undo one contribution.')}</p>
  </section>
  <section><h2>${t('Език и хостинг', 'Language and hosting')}</h2>
    <p>${t('Когато отваряте началната страница без избран език, проверяваме държавата по IP адреса в паметта на сървъра. Не го записваме в базата и не го пращаме на външна услуга за местоположение. При липса на резултат използваме езика на браузъра. Ръчният избор се пази в бисквитката esignal_lang за 180 дни. Може да я изтриете от браузъра.',
      'When you open the home page without a saved language, we check the country of your IP address in server memory. We do not save it in the database or send it to a location provider. We use your browser language as a fallback. If you choose a language, the esignal_lang cookie remembers it for 180 days. You can clear it in your browser.')}</p>
    <p>${t('Използваме технически данни, за да поддържаме услугата достъпна и да ограничаваме злоупотреби. Това е нашият легитимен интерес. Хостингът в Railway поддържа отделни технически дневници за заявките.',
      'Our legitimate interest is to keep the service available and limit abuse. Our host Railway keeps separate technical request logs.')}
      <a href="https://railway.com/legal/privacy">Railway</a> · <a href="https://github.com/sapics/ip-location-db">IP Location DB</a></p>
  </section>
  <section><h2>${t('Поддръжка и права', 'Support and your choices')}</h2>
    <p>${t('Ако дадете съгласие и изпратите формата за контакт, Resend доставя съобщението и имейла за отговор, ако има такъв, до Gmail на DYanis. Те служат за отговор и решаване на проблема и се пазят в пощата, докато това е необходимо. Доставчиците имат собствени срокове и могат да обработват информация извън ЕС.',
      'If you consent and send the support form, Resend delivers your message and optional reply address to the Gmail inbox of DYanis. Support mail is kept as long as needed to answer and resolve your request. Providers set their own retention periods and may process data outside the EU.')}
      <a href="https://resend.com/legal/privacy-policy">Resend</a> · <a href="https://policies.google.com/privacy">Google</a></p>
    <p>${t('Можете да оттеглите съгласието си за бъдеща обработка, да поискате достъп, поправка, копие, изтриване или ограничаване и да възразите срещу обработката. За целта се свържете с DYanis. Можете да подадете жалба и до КЗЛД.',
      'You can withdraw consent for future use, ask for access, correction, a copy, deletion or a restriction, or object to processing. Contact DYanis about your request. You can also complain to the Bulgarian Commission for Personal Data Protection.')}</p>
    <p class="inline"><a href="${base}support">${t('Контакт с DYanis', 'Contact DYanis')}</a>
      <a href="https://cpdp.bg/">${t('КЗЛД', 'Data protection authority')}</a></p>
  </section>`
}

function terms({ t, base }) {
  return `<p class="lead">${t('eSignal BG е безплатен и независим проект на DYanis. Не е държавна услуга и не представлява институциите.',
    'eSignal BG is a free, independent project by DYanis. It is not a government service and does not represent any authority.')}</p>
  <section><h2>${t('Преди подаване', 'Before filing')}</h2>
    <p>${t('При непосредствена опасност се обадете на 112. Насоките са общи. Не са правен съвет. Проверете адресата, сроковете, изискванията и начина на подписване на официалната страница.',
      'Call 112 in immediate danger. The guides give general information, not legal advice. Check the recipient, deadlines, requirements and signature rules on the official page.')}</p>
    <p>${t('Използвайте само проверими факти и материали, които имате право да споделите. Не изпращайте неверни сведения, спам или чужди лични данни без основание. Проверете каква част от сигнала може да бъде публична.',
      'Use facts you can check and materials you may share. Do not send false claims, spam or personal details of other people without good reason. Check which parts of your report may be public.')}</p>
  </section>
  <section><h2>${t('Вашето одобрение', 'Your approval')}</h2>
    <p>${t('Черновата не е подаден сигнал. Прегледайте получателя, текста и приложенията преди всяко изпращане. Влизайте в профилите си и подписвайте лично. При неясен резултат проверете в институцията преди повторен опит.',
      'A draft is not a filed report. Review the recipient, text and attachments before each send. Sign in and sign documents yourself. If the result is unclear, check with the authority before trying again.')}</p>
    <p>${t('Плъгинът зависи от достъпа на вашето приложение до файлове, браузър и напомняния. Не можем да гарантираме приемане, отговор, срок или точност на доброволната статистика.',
      'The plugin depends on your app’s access to files, a browser and reminders. We cannot guarantee acceptance, a reply, timing or the accuracy of voluntary counts.')}</p>
    <p class="inline"><a href="${base}privacy">${t('Поверителност', 'Privacy')}</a>
      <a href="https://github.com/DYanis/esignal-bg/blob/main/LICENSE">${t('Лиценз MIT', 'MIT license')}</a></p>
  </section>`
}

export const policies = { privacy, terms }
