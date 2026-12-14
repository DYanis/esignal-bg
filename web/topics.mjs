// Official links reviewed on 14 December 2026. Each city link covers its own municipality.
export const urls = {
  sofia: 'https://call.sofia.bg/bg/Signal/Create/',
  plovdiv: 'https://www.plovdiv.bg/fmenu/signals/',
  varna: 'https://signal.varna.bg/',
  burgas: 'https://www.burgas.bg/bg/polezni-telefoni',
  ruse: 'https://signali.obshtinaruse.bg/',
  staraZagora: 'https://signals.starazagora.bg/bg/signals/add',
  traffic: 'https://www.mvr.bg/opp/полезна-информация1/полезна-пътна-информация/контакти',
  cityPolice: 'https://www.mvr.bg/sdvr/дейности/пътна-полиция/сигнали-за-нарушения/сигнали-за-нарушения-на-правилата-за-движение',
  provincePolice: 'https://mvr.bg/sofia/bg/contacts',
  consumerForm: 'https://kzp.bg/bg/signals',
  consumerGuide: 'https://kzp.bg/bg/kak-se-podava-zhalba-signal',
  consumerRoutes: 'https://kzp.bg/bg/za-kakvo-e-vashata-zhalba-signal',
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
      heading: 'Неправилно паркиране',
      summary: 'Кола блокира тротоар, рампа или пешеходна пътека? Подайте сигнал до общината, в която е паркирана.',
      requirements: [
        'Посочете населеното място, улицата и номера или отбележете мястото на карта.',
        'Запишете датата и часа. Колата още ли е там?',
        'Опишете какво е блокирано и какви знаци или маркировка има наблизо.',
        'Ако е безопасно, снимайте от разстояние какво пречи на преминаването.'
      ],
      note: 'При непосредствена опасност се обадете на 112. В София текстът и снимките може да се виждат от всички. Не включвайте лични данни в тях.',
      links: [
        { label: 'София · Call Sofia', url: urls.sofia },
        { label: 'Пловдив · Формуляр за сигнали', url: urls.plovdiv },
        { label: 'Варна · Портал за сигнали', url: urls.varna },
        { label: 'Бургас · Телефони за сигнали', url: urls.burgas },
        { label: 'Русе · Неспешни сигнали', url: urls.ruse },
        { label: 'Стара Загора · Сигнал с адрес', url: urls.staraZagora }
      ],
      prompt: 'Кола блокира рампа на тротоар. Попитай ме за мястото и часа, провери коя община приема сигнала и ми покажи чернова без лични данни. Не изпращай нищо.'
    },
    en: {
      title: 'Parking',
      authority: 'Municipality',
      heading: 'Illegal parking',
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
      heading: 'Опасно шофиране',
      summary: 'Ако опасността е отминала, подайте сигнал до Пътна полиция в областта, където е станало нарушението. София-град и Софийска област имат различни служби.',
      requirements: [
        'Запишете датата, часа, пътя и посоката на движение.',
        'Посочете близко кръстовище или друг ориентир.',
        'Опишете маневрата и пътните знаци. Не гадайте с каква скорост се е движил автомобилът.',
        'Ако имате запис, запазете оригинала и отбележете кога се вижда нарушението.'
      ],
      note: 'При непосредствена опасност се обадете на 112 от безопасно място. Не преследвайте автомобила и не снимайте, докато шофирате.',
      links: [
        { label: 'Пътна полиция по области', url: urls.traffic },
        { label: 'София-град · СДВР', url: urls.cityPolice },
        { label: 'Софийска област · ОДМВР София', url: urls.provincePolice }
      ],
      prompt: 'Видях опасно изпреварване. Случаят приключи. Помогни ми да опиша само видяното, провери коя служба отговаря за мястото и ми покажи чернова. Не изпращай нищо.'
    },
    en: {
      title: 'Unsafe driving',
      authority: 'Traffic Police',
      heading: 'Unsafe driving',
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
      heading: 'Жалба до КЗП',
      summary: 'Ако търговецът е отказал рекламация, подвел ви е с оферта или не спазва условията за онлайн покупка, подайте жалба до Комисията за защита на потребителите.',
      requirements: [
        'Име на търговеца и адрес на магазина или сайта.',
        'Какво купихте, кога и за колко?',
        'Какво поискахте, кога и как ви отговориха?',
        'Касова бележка, фактура, гаранция или имейли.'
      ],
      note: 'Скрийте данните на банковата си карта. Влезте в сайта на КЗП или подайте жалбата в офис. Запазете входящия номер. Подаването на жалба не гарантира, че ще получите парите си обратно.',
      links: [
        { label: 'Вход в сайта на КЗП', url: urls.consumerForm },
        { label: 'Необходими документи', url: urls.consumerGuide },
        { label: 'Кога да се обърнете към друга институция', url: urls.consumerRoutes },
        { label: 'Офиси на КЗП', url: urls.consumerOffices },
        { label: 'Как да проверите жалбата по телефона', url: urls.consumerFollowUp }
      ],
      prompt: 'Магазин отказа да приеме рекламацията ми. Попитай ме какви документи имам и какво искам от търговеца. Покажи ми чернова на жалба до КЗП. Не изпращай нищо.'
    },
    en: {
      title: 'Consumer rights',
      authority: 'KZP',
      heading: 'Complaint to KZP',
      summary: 'Contact Bulgaria’s Commission for Consumer Protection if a seller rejects a warranty claim, advertises a misleading offer or breaks the terms of an online sale.',
      requirements: [
        'Name the seller and give the shop address or website.',
        'Note the date, product or service and the amount paid.',
        'Explain what you asked for, when and how the seller replied.',
        'Gather any receipt, invoice, warranty or messages.'
      ],
      note: 'Hide payment card details. Sign in to file online or visit a KZP office. Keep the reference number. Filing a complaint does not guarantee a refund.',
      links: [
        { label: 'Sign in to file with KZP', url: urls.consumerForm },
        { label: 'Documents you need', url: urls.consumerGuide },
        { label: 'When to contact a different authority', url: urls.consumerRoutes },
        { label: 'KZP offices across Bulgaria', url: urls.consumerOffices },
        { label: 'How to follow up by phone', url: urls.consumerFollowUp }
      ],
      prompt: 'A shop refused to accept my warranty claim. Ask what proof I have and what I want the seller to do. Show me a draft complaint to KZP in Bulgarian. Do not send anything.'
    }
  },
  tax: {
    bg: {
      title: 'Данъци и осигуровки',
      authority: 'НАП',
      heading: 'Сигнал до НАП',
      summary: 'Не ви издадоха касова бележка или се съмнявате, че работодателят ви не внася осигуровки? Подайте сигнал до Националната агенция за приходите.',
      requirements: [
        'Посочете търговеца или работодателя, мястото и датата или периода.',
        'Посочете часа, сумата и начина на плащане. Какъв документ получихте?',
        'За кои месеци се съмнявате, че не са внесени осигуровки? Как разбрахте?',
        'В писмен сигнал посочете трите си имена и постоянен адрес или адрес за кореспонденция. Скрийте банковите данни.'
      ],
      note: 'НАП приема сигнали по телефона, по пощата със саморъчен подпис или по имейл с квалифициран електронен подпис (КЕП). Не разглежда анонимни сигнали или сигнали за нарушения отпреди повече от две години.',
      links: [
        { label: 'Изисквания и телефон на НАП', url: urls.revenue },
        { label: 'Офиси на НАП по места', url: urls.revenueOffices }
      ],
      prompt: 'След покупка не получих касов бон. Попитай ме за обекта и плащането, без да искаш банкови данни. Покажи ми чернова до НАП и обясни как да я подпиша. Не изпращай нищо.'
    },
    en: {
      title: 'Taxes & receipts',
      authority: 'NRA (NAP)',
      heading: 'Report to the NRA',
      summary: 'Contact Bulgaria’s National Revenue Agency (NRA) if a business did not give you a receipt or you suspect your employer missed social insurance payments.',
      requirements: [
        'Identify the shop or company, location and date or period.',
        'For a purchase, give the time, amount, payment method and any document you received.',
        'For social insurance, list the months in question and how you know.',
        'In a written report, include your full name and permanent or mailing address. Hide bank details.'
      ],
      note: 'The NRA accepts reports by phone, by post with a handwritten signature or by email with a qualified electronic signature. It does not process anonymous reports or reports of events over two years ago.',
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
      heading: 'Сигнал до КЗК',
      summary: 'Комисията за защита на конкуренцията приема сигнали с име или анонимно при съмнения за уговорени цени или злоупотреба с господстващо положение.',
      requirements: [
        'Посочете фирмите, пазара, стоките или услугите и периода.',
        'Отделете това, което сте видели лично, от разказите на други хора.',
        'Какво ви кара да подозирате уговорка? Сходните цени сами по себе си не я доказват.',
        'Приложете само оферти или документи, с които разполагате законно.',
        'Ако искате да останете анонимни, проверете дали текстът или файловете разкриват кои сте.'
      ],
      note: 'Анонимният сигнал сам по себе си не води до образуване на производство. Въведете лично адреса от указанията на КЗК. За официално искане проверете образеца, таксата и изискванията за подпис.',
      links: [
        { label: 'Указания на КЗК за сигнали', url: urls.competition },
        { label: 'Кога КЗК образува производство', url: urls.competitionGuide },
        { label: 'Образци на искания до КЗК', url: urls.petitions }
      ],
      prompt: 'Имам съмнения за уговорени цени. Първо обясни вариантите за анонимен сигнал и сигнал с име. Подготви чернова без лични данни и без да представяш съмненията като факти. Не изпращай нищо.'
    },
    en: {
      title: 'Competition',
      authority: 'CPC (KZK)',
      heading: 'Report to the CPC',
      summary: 'The Commission on Protection of Competition takes named and anonymous tips about price fixing or abuse of a dominant position.',
      requirements: [
        'Describe the companies, market, goods or services and time period.',
        'Separate what you saw from what others told you.',
        'Explain why you suspect an agreement. Matching prices alone do not prove one.',
        'Include only offers or documents you obtained legally.',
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
      heading: 'Сигнал до РЗИ',
      summary: 'За пушене на закрито или лоша хигиена на обществено място се обърнете към регионалната здравна инспекция за съответната област. София-град и Софийска област имат отделни инспекции.',
      requirements: [
        'В кое населено място се намира обектът? Посочете вида, името и адреса му.',
        'Запишете датата и часа. Колко често се случва?',
        'Опишете какво видяхте. Ако става дума за пушене, уточнете дали мястото е закрито.',
        'Изберете снимки, на които не се виждат лица на посетители или медицински данни.'
      ],
      note: 'При спешност се обадете на 112 от безопасно място. За опасни храни се обърнете към БАБХ. Проверете изискванията на вашата РЗИ. За формуляра на Столичната РЗИ подгответе трите си имена, адрес за кореспонденция, телефон и имейл. Ако сте чужд гражданин, дайте личния си номер само на инспекцията.',
      links: [
        { label: 'Намерете РЗИ по област', url: urls.inspectorates },
        { label: 'София-град · Формуляр за сигнали', url: urls.cityHealth },
        { label: 'София-град · Телефон за сигнали за пушене', url: urls.citySmoking },
        { label: 'Къде да подадете жалба като пациент', url: urls.patients }
      ],
      prompt: 'В заведение се пушеше на закрито. Помогни ми да опиша мястото и видяното. Намери правилната РЗИ и ми покажи чернова без лични данни. Не изпращай нищо.'
    },
    en: {
      title: 'Public health',
      authority: 'RHI (RZI)',
      heading: 'Report to the RHI',
      summary: 'For indoor smoking or poor hygiene in a public place, contact the local health inspectorate. Sofia city and Sofia Province have separate inspectorates.',
      requirements: [
        'Give the town, type of venue, name and address.',
        'Note the date, time and how often it happens.',
        'Describe what you saw. For smoking, say whether the space was enclosed.',
        'Choose photos that show no faces or medical details.'
      ],
      note: 'In an emergency, call 112 from a safe place. Report unsafe food to the Bulgarian Food Safety Agency. Check your local inspectorate’s rules. For the Sofia city form, have your full name, mailing address, phone and email ready. If you are a foreign citizen, give your personal number only to the inspectorate.',
      links: [
        { label: 'Regional health inspectorates and contacts', url: urls.inspectorates },
        { label: 'Sofia city health inspectorate report form', url: urls.cityHealth },
        { label: 'Sofia city, phone line for smoking reports', url: urls.citySmoking },
        { label: 'Where to file a patient complaint', url: urls.patients }
      ],
      prompt: 'I saw people smoking indoors at a restaurant. Help me describe the venue and what I saw. Find the right health inspectorate and show me a Bulgarian draft without personal details. Do not send anything.'
    }
  },
  food: {
    bg: {
      title: 'Проблем с храна',
      authority: 'БАБХ',
      heading: 'Сигнал до БАБХ',
      summary: 'За проблем с храна потърсете Българската агенция по безопасност на храните. Изберете дирекцията по мястото на продажба или приготвяне. София-град и Софийска област имат отделни дирекции.',
      requirements: [
        'Как се казва магазинът или заведението? Къде се намира и кога го посетихте?',
        'Какъв е продуктът? Какво забелязахте при продажбата, приготвянето или съхранението му?',
        'Запишете номера на партидата и срока на годност, ако се виждат.',
        'Пазете касовата бележка. Ако можете, снимайте етикета.'
      ],
      note: 'Не опитвайте съмнителна храна. При спешност се обадете на 112. Във формуляра на БАБХ изберете получател и въведете кода лично.',
      links: [
        { label: 'Към формуляра на БАБХ', url: urls.food },
        { label: 'Областни дирекции и контакти', url: urls.foodOffices }
      ],
      prompt: 'Забелязах проблем с опаковката на хранителен продукт. Попитай ме какво се вижда на етикета и къде е купен. Покажи ми чернова за местната дирекция на БАБХ. Не изпращай нищо.'
    },
    en: {
      title: 'Food safety',
      authority: 'BFSA',
      heading: 'Report to the BFSA',
      summary: 'Choose the Bulgarian Food Safety Agency office where the food was sold or prepared. Sofia city and Sofia Province have separate offices.',
      requirements: [
        'Name the shop or restaurant and give its address and the time of your visit.',
        'Describe the product and what you noticed about its sale, handling or storage.',
        'Note the batch number and date on the label if visible.',
        'Keep your receipt. Take a photo of the label if you can.'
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
      heading: 'Къде да подам сигнал?',
      summary: 'Изберете според проблема. За развалена храна потърсете БАБХ. Ако в същия магазин не са ви издали касова бележка, обърнете се към НАП.',
      requirements: [
        'Опишете случая накратко, без имена и лични данни.',
        'Къде се случи и по кое време? Посочете населеното място.',
        'Продължава ли проблемът? Какво искате да се промени?'
      ],
      note: 'При непосредствена опасност се обадете на 112. В останалите случаи проверете кой отговаря за проблема, преди да споделите лични данни.',
      links: [],
      prompt: 'Не знам къде да подам сигнал в България. Попитай ме какво се случи, къде и кога. Провери официалния източник, предложи един получател и ми покажи чернова. Не изпращай нищо.'
    },
    en: {
      title: 'Not sure?',
      authority: 'Find an office',
      heading: 'Where should I report it?',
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
