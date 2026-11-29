/*
 * Политика конфиденциальности и условия использования (ru / en / kk).
 * При изменении текста обновите UPDATED_AT.
 */
export const UPDATED_AT = "2026-11-29";
export const CONTACT_EMAIL = "allergy.tracker.dev@gmail.com";

export const LEGAL = {
  privacy: {
    ru: {
      title: "Политика конфиденциальности",
      updated: "Обновлено",
      intro:
        "Allergy Tracker — личный дневник аллергии. Мы понимаем, что сведения о здоровье — чувствительные данные, поэтому собираем только то, что нужно для работы приложения, не продаём данные и не показываем рекламу.",
      sections: [
        {
          title: "Какие данные мы храним",
          items: [
            "Аккаунт: email и зашифрованный (хешированный) пароль. При входе через Google — email и идентификатор аккаунта Google. При входе через Telegram — идентификатор, имя пользователя и имя в Telegram.",
            "Профиль: имя, дата рождения, пол, часовой пояс и язык — если вы их указали.",
            "Данные о здоровье, которые вы вносите сами: аллергены, симптомы, сезон, ежедневные чекапы и заметки, лекарства и отметки о приёме, план и события АСИТ.",
            "Напоминания и настройки уведомлений; для push-уведомлений — технический адрес подписки вашего устройства.",
            "IP-адрес используется только для защиты от подбора пароля и не сохраняется в базе.",
          ],
        },
        {
          title: "Зачем",
          items: [
            "Чтобы вести ваш дневник, показывать статистику и формировать отчёт для врача.",
            "Чтобы присылать напоминания, которые вы включили (Telegram, push-уведомления, письма для сброса пароля).",
            "Чтобы защищать аккаунт от взлома.",
          ],
        },
        {
          title: "Кому данные передаются",
          items: [
            "Мы не продаём и не передаём данные третьим лицам для рекламы или аналитики.",
            "Для работы приложения используются сервисы: Railway (сервер и база данных), Vercel (сайт), Telegram (сообщения бота, если вы его подключили), Google (вход через Google), Gmail (письма), службы push-уведомлений браузеров (Google, Apple, Mozilla) — только для доставки уведомлений.",
            "Серверы могут находиться за пределами вашей страны.",
          ],
        },
        {
          title: "Хранение и удаление",
          items: [
            "Данные хранятся, пока у вас есть аккаунт.",
            "В «Настройках» можно скачать все свои данные одним файлом и удалить аккаунт — вместе с ним сразу удаляются все записи.",
            "Резервные копии базы, если они есть, перезаписываются со временем.",
          ],
        },
        {
          title: "Ваши права",
          items: [
            "Посмотреть, исправить, выгрузить и удалить свои данные — в приложении или по письму на адрес ниже.",
            "Отозвать согласие на уведомления — в разделе «Напоминания» или отвязав Telegram.",
          ],
        },
        {
          title: "Хранение в браузере",
          items: [
            "Сайт сохраняет в браузере (localStorage) только данные для входа, выбранные тему и язык. Рекламных и аналитических cookie нет.",
          ],
        },
        {
          title: "Важно",
          items: [
            "Allergy Tracker не является медицинским изделием и не заменяет консультацию врача.",
            "Если вам меньше 18 лет, пользуйтесь приложением с согласия родителей или опекунов.",
            "Если политика изменится, мы обновим дату на этой странице.",
          ],
        },
      ],
      contact: "Вопросы и запросы о данных",
    },
    en: {
      title: "Privacy Policy",
      updated: "Updated",
      intro:
        "Allergy Tracker is a personal allergy diary. Health information is sensitive, so we collect only what the app needs to work, never sell data and show no ads.",
      sections: [
        {
          title: "What we store",
          items: [
            "Account: email and a hashed password. With Google sign-in — your email and Google account ID. With Telegram sign-in — your Telegram ID, username and name.",
            "Profile: name, date of birth, sex, time zone and language — if you provide them.",
            "Health data you enter yourself: allergens, symptoms, season, daily check-ups and notes, medications and intake logs, AIT plan and events.",
            "Reminders and notification settings; for push notifications — your device's technical subscription address.",
            "Your IP address is used only to protect against password guessing and is not stored in the database.",
          ],
        },
        {
          title: "Why",
          items: [
            "To keep your diary, show statistics and build a report for your doctor.",
            "To send the reminders you turned on (Telegram, push notifications, password reset emails).",
            "To protect your account.",
          ],
        },
        {
          title: "Who receives data",
          items: [
            "We do not sell data or share it with third parties for advertising or analytics.",
            "The app relies on: Railway (server and database), Vercel (website), Telegram (bot messages, if you connect it), Google (Google sign-in), Gmail (emails) and browser push services (Google, Apple, Mozilla) — only to deliver notifications.",
            "Servers may be located outside your country.",
          ],
        },
        {
          title: "Retention and deletion",
          items: [
            "Data is kept while you have an account.",
            "In Settings you can download all your data as one file and delete your account — all records are deleted with it immediately.",
            "Database backups, if any, are overwritten over time.",
          ],
        },
        {
          title: "Your rights",
          items: [
            "View, correct, export and delete your data — in the app or by emailing the address below.",
            "Withdraw consent to notifications — under Reminders or by disconnecting Telegram.",
          ],
        },
        {
          title: "Browser storage",
          items: [
            "The site keeps only your sign-in data, theme and language in the browser (localStorage). There are no advertising or analytics cookies.",
          ],
        },
        {
          title: "Important",
          items: [
            "Allergy Tracker is not a medical device and does not replace a doctor's advice.",
            "If you are under 18, use the app with the consent of a parent or guardian.",
            "If this policy changes, we will update the date on this page.",
          ],
        },
      ],
      contact: "Questions and data requests",
    },
    kk: {
      title: "Құпиялылық саясаты",
      updated: "Жаңартылды",
      intro:
        "Allergy Tracker — жеке аллергия күнделігі. Денсаулық туралы мәліметтер сезімтал болғандықтан, біз тек қосымшаның жұмысына қажетті деректерді жинаймыз, деректерді сатпаймыз және жарнама көрсетпейміз.",
      sections: [
        {
          title: "Қандай деректерді сақтаймыз",
          items: [
            "Аккаунт: email және шифрланған (хештелген) құпиясөз. Google арқылы кіргенде — email және Google аккаунтының идентификаторы. Telegram арқылы кіргенде — Telegram идентификаторы, пайдаланушы аты және аты.",
            "Профиль: аты, туған күні, жынысы, уақыт белдеуі және тілі — егер көрсетсеңіз.",
            "Өзіңіз енгізетін денсаулық деректері: аллергендер, симптомдар, маусым, күнделікті чекаптар мен ескертпелер, дәрілер мен қабылдау белгілері, АСИТ жоспары мен оқиғалары.",
            "Еске салғыштар мен хабарландыру баптаулары; push-хабарландырулар үшін — құрылғыңыздың техникалық жазылым мекенжайы.",
            "IP-мекенжай тек құпиясөзді таңдаудан қорғау үшін қолданылады және дерекқорда сақталмайды.",
          ],
        },
        {
          title: "Не үшін",
          items: [
            "Күнделігіңізді жүргізу, статистиканы көрсету және дәрігерге есеп дайындау үшін.",
            "Өзіңіз қосқан еске салғыштарды жіберу үшін (Telegram, push-хабарландырулар, құпиясөзді қалпына келтіру хаттары).",
            "Аккаунтыңызды қорғау үшін.",
          ],
        },
        {
          title: "Деректер кімге беріледі",
          items: [
            "Біз деректерді сатпаймыз және жарнама немесе аналитика үшін үшінші тұлғаларға бермейміз.",
            "Қосымша жұмысы үшін мына сервистер қолданылады: Railway (сервер және дерекқор), Vercel (сайт), Telegram (бот хабарламалары, егер қоссаңыз), Google (Google арқылы кіру), Gmail (хаттар), браузерлердің push-қызметтері (Google, Apple, Mozilla) — тек хабарландыруларды жеткізу үшін.",
            "Серверлер сіздің еліңізден тыс жерде орналасуы мүмкін.",
          ],
        },
        {
          title: "Сақтау және жою",
          items: [
            "Деректер аккаунтыңыз бар болғанша сақталады.",
            "«Баптаулар» бөлімінде барлық деректеріңізді бір файлмен жүктеп алуға және аккаунтты жоюға болады — онымен бірге барлық жазбалар бірден жойылады.",
            "Дерекқордың сақтық көшірмелері, егер бар болса, уақыт өте келе қайта жазылады.",
          ],
        },
        {
          title: "Сіздің құқықтарыңыз",
          items: [
            "Деректеріңізді көру, түзету, жүктеп алу және жою — қосымшада немесе төмендегі мекенжайға хат жазу арқылы.",
            "Хабарландыруларға келісімді қайтарып алу — «Еске салғыштар» бөлімінде немесе Telegram-ды ажырату арқылы.",
          ],
        },
        {
          title: "Браузерде сақтау",
          items: [
            "Сайт браузерде (localStorage) тек кіру деректерін, таңдалған тақырып пен тілді сақтайды. Жарнамалық және аналитикалық cookie жоқ.",
          ],
        },
        {
          title: "Маңызды",
          items: [
            "Allergy Tracker медициналық бұйым емес және дәрігер кеңесін алмастырмайды.",
            "Егер сізге 18 жас толмаса, қосымшаны ата-анаңыздың немесе қамқоршыңыздың келісімімен пайдаланыңыз.",
            "Саясат өзгерсе, осы беттегі күнді жаңартамыз.",
          ],
        },
      ],
      contact: "Деректер туралы сұрақтар мен сұраулар",
    },
  },

  terms: {
    ru: {
      title: "Условия использования",
      updated: "Обновлено",
      intro: "Пользуясь Allergy Tracker, вы соглашаетесь с этими условиями.",
      sections: [
        {
          title: "Сервис",
          items: [
            "Allergy Tracker — бесплатный личный дневник для учёта симптомов аллергии, лекарств и курса АСИТ, с напоминаниями.",
            "Сервис предоставляется «как есть». Мы стараемся, чтобы он работал стабильно, но не можем гарантировать отсутствие перерывов и ошибок, в том числе своевременную доставку напоминаний.",
          ],
        },
        {
          title: "Не медицинская помощь",
          items: [
            "Приложение не ставит диагнозы и не назначает лечение. Баллы и отчёты — справочная информация для вас и вашего врача.",
            "Решения о лечении принимайте вместе с врачом. При ухудшении состояния обращайтесь за медицинской помощью.",
          ],
        },
        {
          title: "Ваш аккаунт",
          items: [
            "Вы отвечаете за сохранность пароля и доступа к своим аккаунтам Telegram и Google.",
            "Не используйте сервис для вреда другим людям, взлома или рассылки спама.",
            "Вы можете в любой момент удалить аккаунт в «Настройках».",
          ],
        },
        {
          title: "Изменения",
          items: [
            "Мы можем менять и развивать сервис и эти условия; дата обновления указана на странице.",
            "Если сервис будет закрываться, постараемся заранее предупредить, чтобы вы успели выгрузить данные.",
          ],
        },
        {
          title: "Ответственность",
          items: [
            "В пределах, разрешённых законом, мы не несём ответственности за косвенный ущерб от использования сервиса или невозможности им воспользоваться.",
          ],
        },
      ],
      contact: "Связь",
    },
    en: {
      title: "Terms of Service",
      updated: "Updated",
      intro: "By using Allergy Tracker you agree to these terms.",
      sections: [
        {
          title: "The service",
          items: [
            "Allergy Tracker is a free personal diary for tracking allergy symptoms, medications and AIT, with reminders.",
            "The service is provided “as is”. We aim to keep it stable but cannot guarantee it will be uninterrupted or error-free, including timely delivery of reminders.",
          ],
        },
        {
          title: "Not medical care",
          items: [
            "The app does not diagnose or prescribe treatment. Scores and reports are for information for you and your doctor.",
            "Make treatment decisions with your doctor. If your condition gets worse, seek medical help.",
          ],
        },
        {
          title: "Your account",
          items: [
            "You are responsible for keeping your password and your Telegram and Google accounts secure.",
            "Do not use the service to harm others, attempt break-ins or send spam.",
            "You can delete your account at any time in Settings.",
          ],
        },
        {
          title: "Changes",
          items: [
            "We may change and improve the service and these terms; the update date is shown on this page.",
            "If the service is going to shut down, we will try to warn you in advance so you can export your data.",
          ],
        },
        {
          title: "Liability",
          items: [
            "To the extent permitted by law, we are not liable for indirect damages arising from using, or being unable to use, the service.",
          ],
        },
      ],
      contact: "Contact",
    },
    kk: {
      title: "Пайдалану шарттары",
      updated: "Жаңартылды",
      intro: "Allergy Tracker-ді пайдалана отырып, сіз осы шарттармен келісесіз.",
      sections: [
        {
          title: "Сервис",
          items: [
            "Allergy Tracker — аллергия симптомдарын, дәрілерді және АСИТ курсын еске салғыштармен бірге есепке алуға арналған тегін жеке күнделік.",
            "Сервис «қандай болса, солай» ұсынылады. Біз оның тұрақты жұмыс істеуіне тырысамыз, бірақ үзілістер мен қателердің болмауына, соның ішінде еске салғыштардың уақытында жетуіне кепілдік бере алмаймыз.",
          ],
        },
        {
          title: "Медициналық көмек емес",
          items: [
            "Қосымша диагноз қоймайды және ем тағайындамайды. Баллдар мен есептер — сізге және дәрігеріңізге арналған анықтамалық ақпарат.",
            "Емдеу туралы шешімдерді дәрігермен бірге қабылдаңыз. Жағдайыңыз нашарласа, медициналық көмекке жүгініңіз.",
          ],
        },
        {
          title: "Сіздің аккаунтыңыз",
          items: [
            "Құпиясөздің және Telegram мен Google аккаунттарыңызға қолжетімділіктің қауіпсіздігіне сіз жауаптысыз.",
            "Сервисті басқаларға зиян келтіру, бұзу немесе спам тарату үшін пайдаланбаңыз.",
            "Аккаунтты кез келген уақытта «Баптаулар» бөлімінде жоюға болады.",
          ],
        },
        {
          title: "Өзгерістер",
          items: [
            "Біз сервисті және осы шарттарды өзгертіп, дамыта аламыз; жаңартылған күні осы бетте көрсетіледі.",
            "Егер сервис жабылатын болса, деректеріңізді жүктеп алуға үлгеруіңіз үшін алдын ала ескертуге тырысамыз.",
          ],
        },
        {
          title: "Жауапкершілік",
          items: [
            "Заң рұқсат ететін шекте біз сервисті пайдаланудан немесе оны пайдалана алмаудан туындаған жанама залал үшін жауап бермейміз.",
          ],
        },
      ],
      contact: "Байланыс",
    },
  },
};
