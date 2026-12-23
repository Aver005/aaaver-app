export type Locale = 'ru' | 'en'

/** Строка в двух языках — для контента в entities */
export type L10n = Record<Locale, string>

/** Раздел политики: абзацы, затем список, затем абзац после списка */
export interface PolicySection {
    title: string
    paragraphs?: string[]
    list?: string[]
    after?: string
}

const ru = {
    nav: {
        projects: 'Проекты',
        games: 'Игры',
        path: 'Путь',
        code: 'Код',
        contact: 'Связаться',
        sections: 'Разделы',
        menu: 'Меню',
        close: 'Закрыть',
        menuOpen: 'Открыть меню',
        menuClose: 'Закрыть меню',
        home: 'aaaver, наверх',
        language: 'Язык',
        localeSwitch: 'Switch to English',
    },
    hero: {
        kicker: 'front-end / fullstack / Rust / gamedev',
        firstName: 'Артемий',
        lastName: 'Аверьянов',
        lede: 'От идеи до продукта.',
        status: 'открыт к интересным задачам',
    },
    /** Длинный текст «обо мне» на странице не виден: он идёт в JSON-LD и llms.txt */
    about: {
        body: 'Сейчас — старший фронтенд-разработчик и R&D в РТА Технологии: ИИ, автоматизация и удобные решения для бизнеса. Один из проектов — OtaScribe: загрузил запись, и стенограмма с кратким саммари уже ждут. До этого четыре года учил детей программировать на Python, JavaScript и Unity. Работа с детьми научила видеть мир в разных красках и воплощать фантазию в реальность — этим я и занимаюсь: довожу идеи до продукта.',
    },
    projects: {
        title: 'Проекты',
        subtitle: 'Самое сокровенное, что можно потрогать руками.',
        pair: 'пара',
        pairNote: 'один агент — два языка',
        visitSite: 'Открыть проект',
        visitRepo: 'Репозиторий проекта',
        trailer: 'Трейлер',
    },
    games: {
        title: 'Игры',
        subtitle: 'Миры, в которые можно зайти: от браузерного шутера до хорроров на Godot и Rust.',
    },
    path: {
        title: 'Путь',
        subtitle: 'Учил, чтобы научиться воплощать фантазию в реальность',
        present: 'сейчас',
        origin: {
            years: '2020 — 2022',
            title: 'Minecraft',
            role: 'Плагины и мини-игры для серверов',
            summary: 'Escape, SkyWars, BedWars: отсюда всё началось',
        },
        lesson: 'Воображение — тоже инструмент',
        lessonNote: 'Преподавание научило не бояться смелых идей и доводить их до дела',
        facts: [
            { value: '7+', label: 'лет пишу код' },
            { value: '55+', label: 'публичных репозиториев' },
            { value: '4', label: 'года преподавал' },
            { value: '10+', label: 'проектов запущено' },
        ],
        stack: 'Стек',
    },
    code: {
        // неразрывный пробел после «в»: предлог не остаётся висеть в конце строки
        title: 'Идея — как ключ в новый мир',
        subtitle: 'Превращаю полёты в облаках в облачные решения: мечты — в продукт.',
        repos: 'Код на GitHub',
        viewAll: 'Все репозитории',
    },
    contact: {
        title: 'Контакт',
        subtitle: 'Расскажите о задаче — отвечу в течение дня.',
        channelsLabel: 'Напрямую',
        nameLabel: 'Имя',
        namePh: 'Как к вам обращаться',
        contactLabel: 'Как связаться',
        contactPh: 'Telegram, почта или телефон',
        messageLabel: 'Сообщение',
        messagePh: 'Пара слов о задаче — или просто привет',
        slideIdle: 'Проведите, чтобы отправить',
        slideArming: 'Готовлю защиту от ботов…',
        slideSending: 'Отправляю…',
        slideDone: 'Доставлено',
        success: 'Уже читаю в Telegram. Скоро отвечу',
        errValidation: 'Где-то пусто или слишком коротко — загляните в поля',
        errRateLimit: 'Слишком много сообщений подряд. Давайте через час',
        errCaptcha: 'Браузер не прошёл проверку на бота. Обновите страницу и попробуйте снова',
        errServer: 'Что-то сломалось по дороге. Напишите мне в Telegram напрямую',
        hint: 'Без капчи: пока печатаете, браузер сам решает задачу',
        consentLabel: 'Я даю согласие на обработку персональных данных',
        consentOpen: 'читать соглашение',
        policyLink: 'политика обработки данных',
        consentRequired: 'Осталось поставить галочку согласия',
        consentModalTitle: 'Согласие на обработку персональных данных',
        consentModalLead:
            'Отправляя форму, вы свободно, своей волей и в своём интересе даёте согласие на обработку персональных данных в соответствии с Федеральным законом РФ № 152-ФЗ "О персональных данных".',
        consentSections: [
            {
                title: 'Оператор',
                body: 'Оператором персональных данных является владелец сайта aaaver.ru Артемий Аверьянов, ИНН 771392766430. Для связи по вопросам обработки персональных данных: aver.tema.005@ya.ru.',
            },
            {
                title: 'Какие данные обрабатываются',
                body: 'Имя, контакт для обратной связи, текст сообщения, технические данные запроса и антиспам-метрики, необходимые для защиты формы от автоматических отправок.',
            },
            {
                title: 'Цель обработки',
                body: 'Обработка данных нужна только для обратной связи по вашему обращению, защиты формы от спама и хранения истории сообщений, чтобы ни одно обращение не потерялось.',
            },
            {
                title: 'Что происходит с данными',
                body: 'Данные передаются через форму сайта, сохраняются на сервере и пересылаются владельцу сайта в Telegram для ответа на обращение. Сервер сайта и Telegram находятся за пределами РФ, поэтому согласие включает трансграничную передачу данных. Данные не публикуются и не передаются третьим лицам без законных оснований.',
            },
            {
                title: 'Срок и отзыв согласия',
                body: 'Согласие действует до достижения цели обработки или до его отзыва. Вы можете отозвать согласие, написав на aver.tema.005@ya.ru с теми же контактными данными, которые указали в форме.',
            },
        ],
        consentClose: 'Понятно',
    },
    footer: {
        builtWith: 'Собрано руками на React, Bun и Postgres',
        source: 'Исходники',
        privacy: 'Политика обработки персональных данных',
        rights: '© 2026 Артемий Аверьянов',
        curls: 'кудри настоящие',
        top: 'Наверх',
        decor: 'Украшения',
        decorOff: 'Без украшений',
    },
    privacy: {
        back: 'На главную',
        kicker: '152-ФЗ · политика',
        title: 'Политика обработки персональных данных',
        updated: 'Редакция от 30 сентября 2026 года',
        lead: 'Здесь описано, какие персональные данные собирает сайт aaaver.ru, зачем, как они хранятся и как их удалить. Политика опубликована по статье 18.1 Федерального закона № 152-ФЗ «О персональных данных».',
        sections: [
            {
                title: 'Оператор',
                paragraphs: [
                    'Оператор персональных данных — Артемий Аверьянов, владелец сайта aaaver.ru, ИНН 771392766430.',
                    'Вопросы об обработке данных, запросы и отзыв согласия: aver.tema.005@ya.ru.',
                ],
            },
            {
                title: 'Какие данные собираются',
                paragraphs: ['Данные собираются только через форму обратной связи на главной странице:'],
                list: [
                    'имя — как к вам обращаться;',
                    'контакт для ответа — Telegram, почта или телефон, что вы укажете;',
                    'текст сообщения;',
                    'технические данные запроса: IP-адрес, сведения о браузере (User-Agent) и признаки автоматической отправки, по которым форма отсекает спам.',
                ],
                after: 'Сайт не ставит посетителям cookies и не подключает системы веб-аналитики. Специальные категории и биометрические данные не собираются. Пожалуйста, не пишите в сообщении лишнего о себе и других людях.',
            },
            {
                title: 'Цели обработки',
                list: [
                    'ответить на ваше обращение;',
                    'защитить форму от спама и автоматических отправок;',
                    'хранить историю обращений, чтобы ни одно не потерялось.',
                ],
            },
            {
                title: 'Правовое основание',
                paragraphs: [
                    'Согласие субъекта персональных данных (п. 1 ч. 1 ст. 6 152-ФЗ). Согласие даётся отметкой в форме перед отправкой; без неё форма не отправляется. Текст согласия открывается рядом с отметкой.',
                ],
            },
            {
                title: 'Как обрабатываются данные',
                paragraphs: [
                    'Обработка автоматизированная: сбор, запись, хранение, использование и удаление. Сообщение записывается в базу данных на сервере сайта и пересылается оператору в Telegram, чтобы он мог ответить.',
                    'Доступ к данным есть только у оператора. Данные не публикуются, не продаются и не передаются третьим лицам, кроме случаев, прямо предусмотренных законом.',
                ],
            },
            {
                title: 'Трансграничная передача',
                paragraphs: [
                    'Сервер сайта и мессенджер Telegram находятся за пределами Российской Федерации, поэтому отправка формы означает трансграничную передачу персональных данных. Согласие на неё входит в согласие, которое вы даёте в форме.',
                ],
            },
            {
                title: 'Сроки хранения',
                paragraphs: [
                    'Обращения хранятся, пока действует согласие: до достижения цели обработки или до отзыва согласия. После отзыва или по вашему требованию данные удаляются в течение 30 дней.',
                    'Счётчики запросов с IP-адреса, по которым работает ограничение частоты отправки, удаляются автоматически через сутки.',
                ],
            },
            {
                title: 'Ваши права',
                list: [
                    'узнать, какие ваши данные обрабатываются и как;',
                    'потребовать уточнить, заблокировать или удалить их;',
                    'отозвать согласие;',
                    'обжаловать действия оператора в Роскомнадзоре или в суде.',
                ],
                after: 'Запрос отправляйте на aver.tema.005@ya.ru и укажите контакт, который оставляли в форме, — по нему находится обращение. Ответ — в течение 10 рабочих дней.',
            },
            {
                title: 'Защита данных',
                list: [
                    'сайт работает только по HTTPS;',
                    'соединение сервера с базой данных шифруется;',
                    'доступ к базе и панели управления есть только у оператора;',
                    'частота отправки формы ограничена, автоматические отправки отсекаются.',
                ],
            },
            {
                title: 'Изменение политики',
                paragraphs: [
                    'Новая редакция публикуется на этой странице и действует с момента публикации. Дата текущей редакции указана вверху.',
                ],
            },
        ] as PolicySection[],
    },
}

const en: typeof ru = {
    nav: {
        projects: 'Projects',
        games: 'Games',
        path: 'Path',
        code: 'Code',
        contact: 'Contact',
        sections: 'Sections',
        menu: 'Menu',
        close: 'Close',
        menuOpen: 'Open menu',
        menuClose: 'Close menu',
        home: 'aaaver, back to top',
        language: 'Language',
        localeSwitch: 'Переключить на русский',
    },
    hero: {
        kicker: 'front-end / fullstack / Rust / gamedev',
        firstName: 'Artemiy',
        lastName: 'Averyanov',
        lede: 'From idea to product.',
        status: 'open to interesting work',
    },
    about: {
        body: 'These days I am a senior front-end developer and R&D at RTA Technologies: AI, automation and handy solutions for business. One of those products is OtaScribe: upload a recording and the transcript with a short summary is already waiting. Before that I spent four years teaching kids to code in Python, JavaScript and Unity. Working with kids taught me to see the world in many colours and to turn imagination into reality — which is what I do now: I take ideas all the way to product.',
    },
    projects: {
        title: 'Projects',
        subtitle: 'My most treasured work — things you can actually touch.',
        pair: 'pair',
        pairNote: 'one agent — two languages',
        visitSite: 'Open the project',
        visitRepo: 'Project repository',
        trailer: 'Trailer',
    },
    games: {
        title: 'Games',
        subtitle: 'Worlds you can step into: from a browser shooter to horror games built on Godot and Rust.',
    },
    path: {
        title: 'Path',
        subtitle: 'I taught to learn how to turn imagination into reality',
        present: 'now',
        origin: {
            years: '2020 — 2022',
            title: 'Minecraft',
            role: 'Plugins and mini-games for servers',
            summary: 'Escape, SkyWars, BedWars: where it all began',
        },
        lesson: 'Imagination is a tool too',
        lessonNote: 'Teaching taught me not to fear bold ideas and to see them through',
        facts: [
            { value: '7+', label: 'years writing code' },
            { value: '55+', label: 'public repositories' },
            { value: '4', label: 'years teaching' },
            { value: '10+', label: 'projects launched' },
        ],
        stack: 'Stack',
    },
    code: {
        title: 'An idea is a key to a new world',
        subtitle: 'I turn head-in-the-clouds dreams into cloud solutions: dreams into products.',
        repos: 'Code on GitHub',
        viewAll: 'All repositories',
    },
    contact: {
        title: 'Contact',
        subtitle: 'Tell me about your project — I reply within a day.',
        channelsLabel: 'Direct',
        nameLabel: 'Name',
        namePh: 'What should I call you',
        contactLabel: 'How to reach you',
        contactPh: 'Telegram, email or phone',
        messageLabel: 'Message',
        messagePh: 'A few words about the task — or just say hi',
        slideIdle: 'Slide to send',
        slideArming: 'Arming anti-bot shield…',
        slideSending: 'Sending…',
        slideDone: 'Delivered',
        success: 'Already reading it in Telegram. I’ll reply soon',
        errValidation: 'Something is empty or too short — take a look at the fields',
        errRateLimit: 'Too many messages in a row. Let’s try again in an hour',
        errCaptcha: 'The browser failed the bot check. Refresh the page and try again',
        errServer: 'Something broke on the way. Message me on Telegram directly',
        hint: 'No captcha: while you type, the browser solves the puzzle itself',
        consentLabel: 'I consent to the processing of my personal data',
        consentOpen: 'read the agreement',
        policyLink: 'privacy policy',
        consentRequired: 'Just tick the consent box',
        consentModalTitle: 'Consent to Personal Data Processing',
        consentModalLead:
            'By sending the form, you freely, knowingly, and in your own interest consent to the processing of your personal data in line with Russian Federal Law No. 152-FZ "On Personal Data".',
        consentSections: [
            {
                title: 'Operator',
                body: 'The personal data operator is Artemiy Averyanov, the owner of aaaver.ru, TIN 771392766430. Contact for any questions about personal data processing: aver.tema.005@ya.ru.',
            },
            {
                title: 'What data is processed',
                body: 'Your name, contact details for follow-up, message text, and technical request / anti-spam metrics needed to protect the form from automated submissions.',
            },
            {
                title: 'Purpose of processing',
                body: 'The data is processed solely to reply to your request, protect the form from spam, and retain message history so no inquiry gets lost.',
            },
            {
                title: 'What happens to the data',
                body: 'Data is sent through the website form, stored on the server, and forwarded to the site owner via Telegram to answer your request. The website server and Telegram are located outside Russia, so the consent covers cross-border transfer of the data. It is not published or shared with third parties without legal grounds.',
            },
            {
                title: 'Retention and withdrawal',
                body: 'Your consent remains valid until the processing purpose is achieved or until you withdraw it. You can withdraw consent by emailing aver.tema.005@ya.ru from the same contact details you used in the form.',
            },
        ],
        consentClose: 'Understood',
    },
    footer: {
        builtWith: 'Hand-built with React, Bun and Postgres',
        source: 'Source code',
        privacy: 'Privacy policy',
        rights: '© 2026 Artemiy Averyanov',
        curls: 'the curls are real',
        top: 'Back to top',
        decor: 'Decorations',
        decorOff: 'No decorations',
    },
    privacy: {
        back: 'Home',
        kicker: '152-FZ · policy',
        title: 'Personal Data Processing Policy',
        updated: 'Version of 30 September 2026',
        lead: 'This page explains what personal data aaaver.ru collects, why, how it is stored, and how to have it deleted. The policy is published under Article 18.1 of Russian Federal Law No. 152-FZ "On Personal Data". The Russian version prevails.',
        sections: [
            {
                title: 'Operator',
                paragraphs: [
                    'The personal data operator is Artemiy Averyanov, owner of aaaver.ru, TIN 771392766430.',
                    'Questions, requests, and consent withdrawal: aver.tema.005@ya.ru.',
                ],
            },
            {
                title: 'What data is collected',
                paragraphs: ['Data is collected only through the contact form on the home page:'],
                list: [
                    'your name — how to address you;',
                    'a contact for the reply — Telegram, email, or phone, whichever you provide;',
                    'the message text;',
                    'technical request data: IP address, browser details (User-Agent), and signs of automated submission used to filter spam.',
                ],
                after: 'The site sets no cookies for visitors and uses no web analytics. No special categories or biometric data are collected. Please do not include unnecessary details about yourself or other people in the message.',
            },
            {
                title: 'Purposes',
                list: [
                    'to reply to your request;',
                    'to protect the form from spam and automated submissions;',
                    'to keep a history of requests so none gets lost.',
                ],
            },
            {
                title: 'Legal basis',
                paragraphs: [
                    'Consent of the data subject (Art. 6(1)(1) of 152-FZ). Consent is given by ticking the box in the form before sending; the form cannot be sent without it. The consent text opens next to the box.',
                ],
            },
            {
                title: 'How data is processed',
                paragraphs: [
                    'Processing is automated: collection, recording, storage, use, and deletion. The message is saved to the database on the website server and forwarded to the operator via Telegram for a reply.',
                    'Only the operator has access to the data. It is not published, sold, or shared with third parties, except where the law expressly requires it.',
                ],
            },
            {
                title: 'Cross-border transfer',
                paragraphs: [
                    'The website server and the Telegram messenger are located outside the Russian Federation, so sending the form means a cross-border transfer of personal data. Consent to it is part of the consent you give in the form.',
                ],
            },
            {
                title: 'Retention',
                paragraphs: [
                    'Requests are kept while consent is in effect: until the purpose is achieved or consent is withdrawn. After withdrawal or on your request, the data is deleted within 30 days.',
                    'Per-IP request counters used for rate limiting are deleted automatically after a day.',
                ],
            },
            {
                title: 'Your rights',
                list: [
                    'to learn what data about you is processed and how;',
                    'to have it corrected, blocked, or deleted;',
                    'to withdraw consent;',
                    'to appeal the operator’s actions to Roskomnadzor or in court.',
                ],
                after: 'Send requests to aver.tema.005@ya.ru and include the contact you left in the form — that is how the request is found. The reply comes within 10 business days.',
            },
            {
                title: 'Data protection',
                list: [
                    'the site works over HTTPS only;',
                    'the connection between the server and the database is encrypted;',
                    'only the operator has access to the database and the admin panel;',
                    'form submissions are rate-limited and automated submissions are filtered out.',
                ],
            },
            {
                title: 'Changes',
                paragraphs: [
                    'A new version is published on this page and takes effect upon publication. The date of the current version is shown at the top.',
                ],
            },
        ],
    },
}

export const dictionaries: Record<Locale, typeof ru> = { ru, en }
export type Dict = typeof ru
