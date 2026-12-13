// Official pages checked on 13 December 2026. Each city link covers its own municipality.
const urls = {
  sofia: 'https://call.sofia.bg/bg/Signal/Create/',
  plovdiv: 'https://www.plovdiv.bg/fmenu/signals/',
  varna: 'https://signal.varna.bg/',
  burgas: 'https://www.burgas.bg/bg/polezni-telefoni',
  ruse: 'https://signali.obshtinaruse.bg/',
  staraZagora: 'https://signals.starazagora.bg/bg/signals/add',
  traffic: 'https://www.mvr.bg/opp/полезна-информация1/полезна-пътна-информация/контакти',
  cityPolice: 'https://mvr.bg/sdvr/дейности/пътна-полиция/сигнали-за-нарушения/сигнали-за-нарушения-на-правилата-за-движение',
  provincePolice: 'https://mvr.bg/sofia/bg/contacts',
  consumerForm: 'https://kzp.bg/bg/signals',
  consumerGuide: 'https://kzp.bg/bg/kak-se-podava-zhalba-signal',
  consumerOffices: 'https://kzp.bg/bg/kontakti/',
  consumerFollowUp: 'https://kzp.bg/bg/kakvo-se-sluchva-sled-podavane-na-zhalba-signal',
  revenue: 'https://nra.bg/wps/portal/nra/kontakti/connection.nap',
  revenueOffices: 'https://nra.bg/wps/portal/nra/kontakti/connection.nap/contacts.teritorial.structures.nra',
  competition: 'https://www.cpc.bg/signals',
  competitionGuide: 'https://www.cpc.bg/faq',
  petitions: 'https://www.cpc.bg/e-forms',
  inspectorates: 'https://www.mh.government.bg/bg/ministerstvo/vtorostepenni-razporediteli/regionalni-zdravni-inspektsii',
  cityHealth: 'https://srzi.bg/bg/poday-signal',
  citySmoking: 'https://srzi.bg/bg/kontakti/',
  patients: 'https://mh.government.bg/bg/informaciya-za-grazhdani/signali-i-zhalbi',
  food: 'https://babh.web.egov.bg/bfsa-web/contacts/form-of-contact',
  foodOffices: 'https://babh.web.egov.bg/bfsa-web/contacts/obdh-contacts'
}

export const topics = {
  parking: {
    bg: {
      title: 'Паркиране',
      authority: 'Община',
      heading: 'Как да подам сигнал за неправилно паркиране?',
      summary: 'Ако кола блокира тротоар, рампа или пешеходна пътека, проверете как се подават сигнали в общината, където е паркирана.',
      requirements: [
        'Посочете населеното място, улицата и близък номер или точка на картата.',
        'Запишете датата, часа и дали колата още е там.',
        'Опишете какво е блокирано и какви знаци или маркировка виждате.',
        'Ако е безопасно, снимайте препятствието от разстояние.'
      ],
      note: 'При непосредствена опасност се обадете на 112. В София текстът и снимките може да са публични. Не включвайте лични данни в тях.',
      links: [
        { label: 'София-град, неправилно паркиране в Call Sofia', url: urls.sofia },
        { label: 'Пловдив, общинска форма за сигнали', url: urls.plovdiv },
        { label: 'Варна, общински портал за сигнали', url: urls.varna },
        { label: 'Бургас, телефони за неправилно паркиране', url: urls.burgas },
        { label: 'Русе, портал за неспешни сигнали', url: urls.ruse },
        { label: 'Стара Загора, подаване на сигнал с адрес', url: urls.staraZagora }
      ],
      prompt: 'Кола блокира рампа на тротоар. Попитай ме за мястото и часа, провери коя община приема сигнала и ми покажи чернова без лични данни. Не изпращай нищо.'
    },
    en: {
      title: 'Parking',
      authority: 'Municipality',
      heading: 'How to report illegal parking in Bulgaria',
      summary: 'If a car blocks a pavement, ramp or pedestrian crossing, check how the local municipality takes reports.',
      requirements: [
        'Give the town, street and nearest building number or map pin.',
        'Note the date, time and whether the car is still there.',
        'Describe what is blocked and any signs or road markings you can see.',
        'If safe, photograph the obstruction from a distance.'
      ],
      note: 'Call 112 if anyone is in immediate danger. In Sofia, text and photos may be public. Keep personal details out of both.',
      links: [
        { label: 'Sofia city, illegal parking on Call Sofia', url: urls.sofia },
        { label: 'Plovdiv, municipal report form', url: urls.plovdiv },
        { label: 'Varna, municipal reporting portal', url: urls.varna },
        { label: 'Burgas, phone numbers for parking reports', url: urls.burgas },
        { label: 'Ruse, non-emergency reporting portal', url: urls.ruse },
        { label: 'Stara Zagora, report a problem by location', url: urls.staraZagora }
      ],
      prompt: 'A car is blocking a pavement ramp. Ask where and when, check which municipality takes reports and show me a Bulgarian draft without personal details. Do not send anything.'
    }
  },
  driving: {
    bg: {
      title: 'Опасно шофиране',
      authority: 'Пътна полиция',
      heading: 'Сигнал до Пътна полиция за опасно шофиране',
      summary: 'За отминал случай потърсете Пътна полиция по мястото на нарушението. За София-град се обърнете към СДВР, а за Софийска област към ОДМВР София.',
      requirements: [
        'Запишете датата, местния час, пътя и посоката.',
        'Посочете най-близкото кръстовище или ориентир.',
        'Опишете маневрата и видимите знаци, без да гадаете скоростта.',
        'Ако имате запис, пазете оригинала и отбележете точния момент в него.'
      ],
      note: 'При непосредствена опасност се обадете на 112 от безопасно място. Не преследвайте автомобила и не снимайте, докато шофирате.',
      links: [
        { label: 'Контакти на Пътна полиция по области', url: urls.traffic },
        { label: 'СДВР за нарушения в София-град', url: urls.cityPolice },
        { label: 'ОДМВР София за Софийска област', url: urls.provincePolice }
      ],
      prompt: 'Видях опасно изпреварване. Случаят приключи. Помогни ми да опиша само видяното, провери коя служба отговаря за мястото и ми покажи чернова. Не изпращай нищо.'
    },
    en: {
      title: 'Unsafe driving',
      authority: 'Traffic Police',
      heading: 'How to report unsafe driving in Bulgaria',
      summary: 'For a past incident, contact the Traffic Police office where it happened. Sofia city and Sofia Province have separate police offices.',
      requirements: [
        'Note the date, local time, road and direction of travel.',
        'Give the nearest junction or landmark.',
        'Describe the manoeuvre and visible signs. Avoid guessing the speed.',
        'If you have footage, keep the original and note when the incident appears.'
      ],
      note: 'If anyone is in immediate danger, call 112 from a safe place. Do not follow the vehicle or film while driving.',
      links: [
        { label: 'Traffic Police directory by region', url: urls.traffic },
        { label: 'Sofia city police, traffic reports', url: urls.cityPolice },
        { label: 'Sofia Province police, regional contacts', url: urls.provincePolice }
      ],
      prompt: 'I saw a driver overtake dangerously. The incident is over. Help me describe only what I saw, check the local police office and show me a Bulgarian draft. Do not send anything.'
    }
  },
  consumer: {
    bg: {
      title: 'Потребителски права',
      authority: 'КЗП',
      heading: 'Как да подам жалба до КЗП срещу търговец?',
      summary: 'При отказана рекламация, проблем с онлайн покупка или подвеждаща оферта опишете какво искате от търговеца и какво да провери Комисията за защита на потребителите.',
      requirements: [
        'Посочете търговеца и адреса на магазина или сайта.',
        'Запишете датата, стоката или услугата и платената сума.',
        'Опишете какво поискахте, кога и как ви отговориха.',
        'Подгответе касов бон, фактура, гаранция или кореспонденция. Скрийте данните на картата.'
      ],
      note: 'Влезте в сайта на КЗП или подайте жалбата на гише. Пазете входящия номер. Жалбата не гарантира връщане на парите.',
      links: [
        { label: 'КЗП, онлайн форма след вход', url: urls.consumerForm },
        { label: 'Указания на КЗП за жалби и документи', url: urls.consumerGuide },
        { label: 'Офиси на КЗП в страната', url: urls.consumerOffices },
        { label: 'Как да проверите жалбата по телефона с входящ номер', url: urls.consumerFollowUp }
      ],
      prompt: 'Магазин отказа да приеме рекламацията ми. Попитай ме какви документи имам и какво искам от търговеца. Покажи ми чернова на жалба до КЗП. Не изпращай нищо.'
    },
    en: {
      title: 'Consumer rights',
      authority: 'KZP',
      heading: 'How to file a consumer complaint in Bulgaria',
      summary: 'For a rejected warranty claim, online purchase problem or misleading offer, explain what you want the seller to do and what the Commission for Consumer Protection should check.',
      requirements: [
        'Name the seller and give the shop address or website.',
        'Note the date, product or service and the amount paid.',
        'Explain what you asked for, when and how the seller replied.',
        'Gather any receipt, invoice, warranty or messages. Hide payment card details.'
      ],
      note: 'Sign in to file online or visit a KZP office. Keep the reference number. Filing a complaint does not guarantee a refund.',
      links: [
        { label: 'KZP online form, sign-in required', url: urls.consumerForm },
        { label: 'KZP guidance on complaints and documents', url: urls.consumerGuide },
        { label: 'KZP offices across Bulgaria', url: urls.consumerOffices },
        { label: 'How to follow up by phone with a reference number', url: urls.consumerFollowUp }
      ],
      prompt: 'A shop refused to accept my warranty claim. Ask what proof I have and what I want the seller to do. Show me a draft complaint to KZP in Bulgarian. Do not send anything.'
    }
  },
  tax: {
    bg: {
      title: 'Данъци и осигуровки',
      authority: 'НАП',
      heading: 'Сигнал до НАП за неиздаден касов бон или невнесени осигуровки',
      summary: 'Ако не сте получили касов бон или имате съмнения за невнесени осигуровки, опишете фактите, които Националната агенция за приходите може да провери.',
      requirements: [
        'Посочете обекта или фирмата, мястото и датата или периода.',
        'За покупка уточнете часа, сумата, начина на плащане и какъв документ получихте.',
        'За осигуровки посочете за кои месеци имате данни и откъде.',
        'Скрийте банковите данни. Добавете трите си имена и адрес за кореспонденция при подаване до НАП.'
      ],
      note: 'НАП не разглежда анонимни сигнали или такива за нарушения отпреди повече от две години. На хартия се подпишете лично. Онлайн е нужен квалифициран електронен подпис.',
      links: [
        { label: 'НАП, изисквания, срокове и телефон за сигнали', url: urls.revenue },
        { label: 'Адреси и контакти на местните офиси на НАП', url: urls.revenueOffices }
      ],
      prompt: 'След покупка не получих касов бон. Попитай ме за обекта и плащането, без да искаш банкови данни. Покажи ми чернова до НАП и обясни как да я подпиша. Не изпращай нищо.'
    },
    en: {
      title: 'Taxes & receipts',
      authority: 'NRA (NAP)',
      heading: 'Report a missing receipt or unpaid social insurance',
      summary: 'If you did not get a receipt or suspect unpaid social insurance contributions, describe what Bulgaria’s National Revenue Agency can check.',
      requirements: [
        'Identify the shop or company, location and date or period.',
        'For a purchase, give the time, amount, payment method and any document you received.',
        'For social insurance, list the months in question and how you know.',
        'Hide bank details. Add your full name and mailing address when filing with the NRA.'
      ],
      note: 'The NRA does not process anonymous reports or reports of events over two years ago. Sign paper reports by hand. Online filing requires a qualified electronic signature.',
      links: [
        { label: 'NRA reporting rules, time limits and phone line', url: urls.revenue },
        { label: 'Local NRA office addresses and contacts', url: urls.revenueOffices }
      ],
      prompt: 'I did not get a receipt for a purchase. Ask about the shop and payment without requesting bank details. Show me a Bulgarian draft for the NRA and explain how to sign it. Do not send anything.'
    }
  },
  competition: {
    bg: {
      title: 'Конкуренция',
      authority: 'КЗК',
      heading: 'Сигнал до КЗК за съмнение за картел или злоупотреба',
      summary: 'Комисията за защита на конкуренцията приема сигнали с име или анонимно за уговорени цени и злоупотреби с господстващо положение.',
      requirements: [
        'Опишете фирмите, пазара, стоките или услугите и периода.',
        'Отделете видяното лично от чутото от други хора.',
        'Обяснете какво ви кара да подозирате уговорка. Сходните цени сами по себе си не я доказват.',
        'Посочете с какви оферти или документи разполагате законно.',
        'За анонимен сигнал проверете дали текстът или файловете разкриват самоличността ви.'
      ],
      note: 'Анонимният сигнал сам по себе си не води до производство. Въведете сами уеб адреса от указанията на КЗК. За официално искане проверете формуляра, таксата и подписа.',
      links: [
        { label: 'КЗК, указания за сигнали с име и анонимни сигнали', url: urls.competition },
        { label: 'Кога КЗК образува производство', url: urls.competitionGuide },
        { label: 'Образци на искания до КЗК', url: urls.petitions }
      ],
      prompt: 'Имам съмнения за уговорени цени. Първо обясни вариантите за анонимен сигнал и сигнал с име. Подготви чернова без лични данни и без да представяш съмненията като факти. Не изпращай нищо.'
    },
    en: {
      title: 'Competition',
      authority: 'CPC (KZK)',
      heading: 'Report suspected price fixing or abuse of market power',
      summary: 'The Commission on Protection of Competition takes named and anonymous tips about price fixing or abuse of a dominant position.',
      requirements: [
        'Describe the companies, market, goods or services and time period.',
        'Separate what you saw from what others told you.',
        'Explain why you suspect an agreement. Matching prices alone do not prove one.',
        'List any dated offers or documents you hold lawfully.',
        'For an anonymous tip, check whether the text or files reveal your identity.'
      ],
      note: 'An anonymous tip alone does not open a case. Type the web address given by the CPC yourself. For a formal petition, check the form, fee and signature rules.',
      links: [
        { label: 'CPC guidance for named and anonymous tips', url: urls.competition },
        { label: 'When the CPC opens a case', url: urls.competitionGuide },
        { label: 'CPC forms for formal petitions', url: urls.petitions }
      ],
      prompt: 'I suspect price fixing. First explain named and anonymous tips. Prepare a Bulgarian draft without personal details and keep suspicions separate from facts. Do not send anything.'
    }
  },
  health: {
    bg: {
      title: 'Пушене и хигиена',
      authority: 'РЗИ',
      heading: 'Сигнал до РЗИ за пушене на закрито или лоша хигиена',
      summary: 'За проблем на обществено място намерете регионалната здравна инспекция за съответната област. София-град и Софийска област имат различни инспекции.',
      requirements: [
        'Посочете населеното място, вида на обекта, името и адреса му.',
        'Запишете датата, часа и колко често се случва.',
        'Опишете какво видяхте. При пушене уточнете дали мястото е закрито.',
        'Изберете снимки без лица на посетители и без медицински данни.'
      ],
      note: 'Столичната РЗИ изисква имена и адрес за кореспонденция. Проверете условията на вашата инспекция. За опасни храни се обърнете към БАБХ.',
      links: [
        { label: 'Всички РЗИ по области и техните контакти', url: urls.inspectorates },
        { label: 'София-град, форма за сигнал до Столичната РЗИ', url: urls.cityHealth },
        { label: 'София-град, телефон за сигнали за пушене', url: urls.citySmoking },
        { label: 'Министерство на здравеопазването, жалби на пациенти', url: urls.patients }
      ],
      prompt: 'В заведение се пушеше на закрито. Помогни ми да опиша мястото и видяното. Намери правилната РЗИ и ми покажи чернова без лични данни. Не изпращай нищо.'
    },
    en: {
      title: 'Public health',
      authority: 'RHI (RZI)',
      heading: 'Report indoor smoking or poor hygiene in Bulgaria',
      summary: 'For a problem in a public place, find the regional health inspectorate for that area. Sofia city and Sofia Province have separate inspectorates.',
      requirements: [
        'Give the town, type of venue, name and address.',
        'Note the date, time and how often it happens.',
        'Describe what you saw. For smoking, say whether the space was enclosed.',
        'Choose photos that show no faces or medical details.'
      ],
      note: 'Sofia city requires a full name and mailing address. Check the rules at your local inspectorate. Report unsafe food to the Bulgarian Food Safety Agency.',
      links: [
        { label: 'Regional health inspectorates and contacts', url: urls.inspectorates },
        { label: 'Sofia city health inspectorate report form', url: urls.cityHealth },
        { label: 'Sofia city, phone line for smoking reports', url: urls.citySmoking },
        { label: 'Ministry of Health guide to patient complaints', url: urls.patients }
      ],
      prompt: 'I saw people smoking indoors at a restaurant. Help me describe the venue and what I saw. Find the right health inspectorate and show me a Bulgarian draft without personal details. Do not send anything.'
    }
  },
  food: {
    bg: {
      title: 'Проблем с храна',
      authority: 'БАБХ',
      heading: 'Как да подам сигнал до БАБХ за опасна храна?',
      summary: 'Изберете дирекцията на БАБХ според мястото на продажба или приготвяне на храната. София-град и Софийска област имат отделни дирекции.',
      requirements: [
        'Посочете магазина или заведението, адреса и кога го посетихте.',
        'Опишете продукта и какво забелязахте при продажбата, приготвянето или съхранението му.',
        'Ако се виждат, запишете партидата и срока на годност.',
        'Пазете касовата бележка или снимка на етикета, ако имате такива.'
      ],
      note: 'Не опитвайте съмнителна храна. При спешност се обадете на 112. Във формата на БАБХ изберете получател и въведете кода лично.',
      links: [
        { label: 'Контактна форма на БАБХ с избор на получател', url: urls.food },
        { label: 'Областни дирекции по безопасност на храните', url: urls.foodOffices }
      ],
      prompt: 'Забелязах проблем с опаковката на хранителен продукт. Попитай ме какво се вижда на етикета и къде е купен. Покажи ми чернова за местната дирекция на БАБХ. Не изпращай нищо.'
    },
    en: {
      title: 'Food safety',
      authority: 'BFSA',
      heading: 'How to report unsafe food in Bulgaria',
      summary: 'Choose the Bulgarian Food Safety Agency office where the food was sold or prepared. Sofia city and Sofia Province have separate offices.',
      requirements: [
        'Name the shop or restaurant and give its address and the time of your visit.',
        'Describe the product and what you noticed about its sale, handling or storage.',
        'Note the batch number and date on the label if visible.',
        'Keep the receipt or a photo of the label if available.'
      ],
      note: 'Do not taste suspect food. Call 112 in an emergency. On the BFSA form, choose the recipient and enter the verification code yourself.',
      links: [
        { label: 'BFSA contact form with a choice of recipient', url: urls.food },
        { label: 'Regional food safety offices and contacts', url: urls.foodOffices }
      ],
      prompt: 'I noticed a problem with the packaging of a food product. Ask what the label shows and where I bought it. Show me a Bulgarian draft for the local food safety office. Do not send anything.'
    }
  },
  unsure: {
    bg: {
      title: 'Къде да подам?',
      authority: 'Помощ при избор',
      heading: 'До кого да подам сигнал в България?',
      summary: 'Опишете случилото се с няколко думи. Например за развалена храна може да потърсите БАБХ, а за неиздаден касов бон от същия магазин се обърнете към НАП.',
      requirements: [
        'Опишете какво стана, без имена и лични данни.',
        'Посочете населеното място и приблизителното време.',
        'Уточнете дали проблемът продължава и какво искате да се промени.'
      ],
      note: 'При непосредствена опасност се обадете на 112. За неспешен случай проверете кой отговаря за него, преди да добавяте лични данни.',
      links: [],
      prompt: 'Не знам къде да подам сигнал в България. Попитай ме какво се случи, къде и кога. Провери официалния източник, предложи един получател и ми покажи чернова. Не изпращай нищо.'
    },
    en: {
      title: 'Not sure?',
      authority: 'Find an office',
      heading: 'Where should I report a problem in Bulgaria?',
      summary: 'Start with what happened. For example, spoiled food goes to the Food Safety Agency, while a missing receipt from the same shop goes to the Revenue Agency.',
      requirements: [
        'Describe the problem without names or personal details.',
        'Give the town and approximate time.',
        'Say whether the problem is ongoing and what you want to change.'
      ],
      note: 'Call 112 in immediate danger. For a non-emergency, check which office handles the issue before adding personal details.',
      links: [],
      prompt: 'I am unsure where to report a problem in Bulgaria. Ask what happened, where and when. Check an official source, suggest one recipient and show me a Bulgarian draft. Do not send anything.'
    }
  }
}
