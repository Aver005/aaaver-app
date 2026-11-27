import type { Project, SiblingPair } from './types'

export const PROJECTS: Project[] = [
    {
        id: 'otascribe',
        title: 'OtaScribe',
        url: 'http://app.otascribe.ru',
        image: '/projects/otascribe.webp',
        description: {
            ru: 'Сервис транскрибации аудио и видео: загрузил запись — получил текст с таймкодами.',
            en: 'An audio & video transcription service: upload a recording, get text with timecodes.',
        },
        summary: {
            ru: 'Загрузил запись — стенограмма и краткое саммари тебя уже ждут',
            en: 'Drop in a recording — the transcript and summary are waiting',
        },
        tags: ['AI', 'Transcription', 'Audio'],
    },
    {
        id: 'mpga',
        title: 'MPGA',
        url: 'https://mpga.kiviuly.ru',
        image: '/projects/mpga.webp',
        description: {
            ru: 'Превращает HTML-презентацию от нейросети в настоящий .pptx: каждый заголовок, абзац и фигура становятся редактируемым объектом, а не картинкой. Работает в браузере и без интернета.',
            en: 'Turns an AI-generated HTML deck into a real .pptx: every heading, paragraph and shape becomes an editable object instead of a picture. Runs in the browser, works offline.',
        },
        summary: {
            ru: 'Вместо фиксированного сайта — удобный .pptx-шаблон',
            en: 'Instead of a fixed web page — a handy .pptx template',
        },
        tags: ['AI', 'PowerPoint', 'Offline'],
    },
    {
        id: 'craws',
        title: 'Craws',
        url: 'https://github.com/Aver005/craws',
        image: '/projects/craws.webp',
        description: {
            ru: 'Редактор изображений на Rust для тех, кто автоматизирует: тайловый конвейер в линейном свете, кеш по хешу содержимого, одинаковый доступ из интерфейса, консоли, CI и агента по MCP.',
            en: 'An automation-first image editor in Rust: a tiled linear-light pipeline with a content-hash cache, driven equally from the GUI, a headless CLI, CI, or an AI agent over MCP.',
        },
        summary: {
            ru: 'Редактор изображений на Rust для тех, кто автоматизирует',
            en: 'An image editor in Rust for people who automate',
        },
        tags: ['Rust', 'Image', 'CLI'],
    },
    {
        id: 'rhyme-match',
        title: 'Rhyme Match',
        image: '/projects/rhyme-match.webp',
        description: {
            ru: 'Фоновая служба для Windows: выделил слово в любой программе, нажал Ctrl+Alt+R — у курсора открывается окно с рифмами. Ударения из Викисловаря, лучшие рифмы по смыслу выбирает локальная модель. Rust, GPUI, SQLite.',
            en: 'A Windows background service: select a word in any app, press Ctrl+Alt+R and a rhyme window pops up at the cursor. Stress marks come from Wiktionary, a local model picks the best rhymes by meaning. Rust, GPUI, SQLite.',
        },
        summary: {
            ru: 'Рифмы к выделенному слову по одной горячей клавише',
            en: 'Rhymes for the selected word on a single hotkey',
        },
        tags: ['Rust', 'GPUI', 'Desktop'],
    },
    {
        id: 'pocacall',
        title: 'Pocacall',
        url: 'https://call.kiviuly.ru',
        image: '/projects/pocacall.webp',
        description: {
            ru: 'Платформа для видеозвонков без регистрации: зашёл по ссылке — и уже в комнате. Отзывчивый интерфейс, WebRTC под капотом.',
            en: 'A video-call platform with zero sign-up: open the link and you are in the room. Responsive UI, WebRTC under the hood.',
        },
        summary: {
            ru: 'Когда нужно просто позвонить',
            en: 'For when you just need to make a call',
        },
        tags: ['WebRTC', 'React', 'UI/UX'],
    },
    {
        id: 'maushi',
        title: 'Maushi',
        url: 'https://maushi.ru',
        image: '/projects/maushi/hero.webp',
        gallery: [
            '/projects/maushi/hero.webp',
            '/projects/maushi/studio.webp',
            '/projects/maushi/order.webp',
            '/projects/maushi/lk.webp',
        ],
        description: {
            ru: 'Экосистема автоматизированных звукозаписывающих студий: промо-сайт, онлайн-бронирование слотов и личный кабинет клиента.',
            en: 'An ecosystem of automated recording studios: promo site, online slot booking and a client dashboard.',
        },
        summary: {
            ru: 'Главная сеть автоматизированных студий по Москве',
            en: 'Moscow’s leading network of automated studios',
        },
        tags: ['Platform', 'Booking', 'UI/UX'],
    },
    {
        id: 'ki-video',
        title: 'ki-video',
        url: 'https://github.com/Aver005/ki-video',
        image: '/projects/ki-video.webp',
        description: {
            ru: 'Редактор вертикальных роликов из горизонтальных записей: окно 9:16 с панорамой и зумом по ключевым кадрам, дорожки, переходы, цвет, звук, субтитры, экспорт в H.264 и H.265. Интерфейс в браузере, сервер на Bun, обработка через ffmpeg.',
            en: 'A vertical video editor for horizontal recordings: a 9:16 window with keyframed pan and zoom, tracks, transitions, colour, audio, subtitles, H.264 and H.265 export. Browser UI, Bun server, ffmpeg under the hood.',
        },
        summary: {
            ru: 'Из горизонтальной записи — вертикальный ролик',
            en: 'From a horizontal recording to a vertical clip',
        },
        tags: ['Video', 'ffmpeg', 'Bun'],
    },
    {
        id: 'glw',
        title: 'glw',
        url: 'https://github.com/Aver005/gitlab-worker',
        image: '/projects/glw.webp',
        description: {
            ru: 'CLI для задач GitLab через GraphQL: создание задач из markdown, правка любых полей одной строкой, массовые операции по фильтру и учёт времени. Bun и TypeScript без зависимостей, навык для ИИ-агентов.',
            en: 'A CLI for GitLab work items over GraphQL: create issues from markdown, edit any field in one line, bulk operations by filter and time tracking. Bun and TypeScript with zero dependencies, plus a skill for AI agents.',
        },
        summary: {
            ru: 'Задачи GitLab, не выходя из терминала',
            en: 'GitLab issues without leaving the terminal',
        },
        tags: ['CLI', 'GitLab', 'Bun'],
    },
    {
        id: 'kiviuly',
        title: 'Kiviuly',
        image: '/projects/kiviuly.webp',
        wide: true,
        description: {
            ru: 'Свой сервер, который веду сам: больше 20 сервисов в продакшене за Caddy и Docker Compose, общий Postgres, панель деплоя с логами и терминалом, общий UI-кит, файлообменник, звонки на LiveKit и игровые серверы.',
            en: 'A server I run myself: over 20 services in production behind Caddy and Docker Compose, a shared Postgres, a deploy panel with logs and a terminal, a shared UI kit, file sharing, LiveKit calls and game servers.',
        },
        summary: {
            ru: 'Свой сервер: больше 20 сервисов в продакшене, от деплоя до звонков',
            en: 'My own server: over 20 services in production, from deploys to calls',
        },
        tags: ['Docker', 'Caddy', 'Postgres', 'DevOps'],
    },
]

export const GAMES: Project[] = [
    {
        id: 'warcube',
        title: 'WarCube',
        url: 'https://warcube.kiviuly.ru',
        image: '/projects/warcube.webp',
        description: {
            ru: '2D тактический шутер на выживание: кубический боец против волн врагов в разрушаемом окружении. Phaser 3, React и процедурная генерация уровней.',
            en: 'A 2D tactical survival shooter: a cube warrior against waves of enemies in destructible arenas. Phaser 3, React and procedural level generation.',
        },
        summary: {
            ru: 'Разноцветные кубики динамично уничтожают друг друга',
            en: 'Colourful cubes wrecking each other at full speed',
        },
        tags: ['Phaser', 'React', 'Browser'],
    },
    {
        id: 'minecrap',
        title: 'MINECRAP',
        image: '/projects/minecrap/canyon.webp',
        gallery: [
            '/projects/minecrap/canyon.webp',
            '/projects/minecrap/mountains.webp',
            '/projects/minecrap/biomes.webp',
            '/projects/minecrap/mob.webp',
            '/projects/minecrap/sepia.webp',
        ],
        description: {
            ru: 'Кубическая песочница на выживание: бесконечный мир с биомами и пещерами, крафт, печи и сундуки, голод и здоровье, мобы с ИИ, свет, смена дня и ночи, одиночная и сетевая игра. Ядро на Rust без движка, клиент на Godot 4.',
            en: 'A voxel survival sandbox: an infinite world with biomes and caves, crafting, furnaces and chests, hunger and health, mobs with AI, lighting, day and night, single and multiplayer. Engine-free Rust core, Godot 4 client.',
        },
        summary: {
            ru: 'Бесконечный кубический мир, где выживают вместе',
            en: 'An endless block world to survive in together',
        },
        tags: ['Rust', 'Godot', 'Multiplayer'],
        trailer: {
            wide: { video: '/projects/minecrap/trailer.mp4', poster: '/projects/minecrap/trailer.webp' },
            tall: { video: '/projects/minecrap/trailer-vertical.mp4', poster: '/projects/minecrap/trailer-vertical.webp' },
        },
    },
    {
        id: 'fell',
        title: 'FELL',
        image: '/projects/fell.webp',
        description: {
            ru: 'Сетевой хоррор про город в вечном Тумане: днём выжившие ищут вещи и торгуют, ночью прячутся в Очагах — и не знают, кто из соседей уже перешёл на сторону тьмы. Клиент на Godot, сервер и правила на Rust.',
            en: 'A multiplayer horror set in a town under endless Fog: by day survivors scavenge and trade, by night they hide in Hearths — never knowing which neighbour has already sided with the dark. Godot client, Rust server and rules.',
        },
        summary: {
            ru: 'Туман, ночь и сосед, которому нельзя верить',
            en: 'Fog, night and a neighbour you cannot trust',
        },
        tags: ['Godot', 'Rust', 'Multiplayer'],
    },
    {
        id: 'deadcount',
        title: 'DEADCOUNT',
        image: '/projects/deadcount.webp',
        description: {
            ru: 'DEADCOUNT: HOME SWEET HELL — хоррор на выживание от первого лица в духе PS1: процедурный особняк, шесть костей оккультистов, ритуал в подвале и Хозяин, который просыпается на третьей кости. Godot 4 и Rust.',
            en: 'DEADCOUNT: HOME SWEET HELL — a first-person PS1-style survival horror: a procedural mansion, six occultist bones, a ritual in the basement and a Master who wakes at the third bone. Godot 4 and Rust.',
        },
        summary: {
            ru: 'Дом помнит. Дом не отпустит',
            en: 'The house remembers. The house won’t let go',
        },
        tags: ['Godot', 'Rust', 'Horror'],
    },
    {
        id: 'ride-or-die',
        title: 'RIDE OR DIE',
        image: '/projects/ride-or-die.webp',
        description: {
            ru: 'Сатира на курьерство в зомби-апокалипсисе: панк на электросамокате сбивает зомби, прыгает с бордюров и довозит суп до домофона, пока тот не остыл. Своя физика самоката, Godot и Rust.',
            en: 'A courier satire set in a zombie apocalypse: a punk on an e-scooter runs over zombies, jumps kerbs and gets the soup to the door before it goes cold. Custom scooter physics, Godot and Rust.',
        },
        summary: {
            ru: 'Суп должен доехать горячим, даже через зомби',
            en: 'The soup arrives hot, zombies or not',
        },
        tags: ['Godot', 'Rust', 'Physics'],
    },
]

export const SIBLINGS: SiblingPair = {
    brothers: [
        {
            id: 'poopseek',
            title: 'PoopSeek',
            url: 'https://github.com/Aver005/poopseek',
            image: '/projects/poopseek.webp',
            description: {
                ru: 'Терминальный ИИ-агент на TypeScript и Bun: автономный agent-loop, 31+ инструмент, восемь LLM-провайдеров, протоколы MCP и ACP, семантический поиск по кодовой базе.',
                en: 'A terminal AI agent in TypeScript and Bun: an autonomous agent loop, 31+ tools, eight LLM providers, MCP and ACP protocols, and semantic codebase search.',
            },
            summary: {
                ru: 'ИИ-агент для терминала, который не просит с вас денег',
                en: 'A terminal AI agent that never asks you for money',
            },
            tags: ['AI', 'CLI', 'Bun'],
        },
        {
            id: 'pooprusteek',
            title: 'PoopRusteek',
            url: 'https://github.com/Aver005/pooprusteek',
            image: '/projects/pooprusteek.webp',
            description: {
                ru: 'Перезапись PoopSeek на Rust с богатым TUI: Ratatui, Catppuccin-тема, потоковый вывод, PoW через WASM, MCP и ACP-сервер, PTY для интерактивных процессов.',
                en: 'A Rust rewrite of PoopSeek with a rich TUI: Ratatui, Catppuccin theme, streaming output, PoW via WASM, MCP and ACP server, PTY for interactive processes.',
            },
            summary: {
                ru: 'Его старший брат-близнец, говорящий на другом языке',
                en: 'Its older twin brother, speaking another language',
            },
            tags: ['AI', 'CLI', 'Rust'],
        },
    ],
}
