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
            ru: 'Загрузил запись — получил текст с таймкодами.',
            en: 'Upload a recording, get text with timecodes.',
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
            ru: 'Превращает HTML-презентацию от нейросети в редактируемый .pptx.',
            en: 'Turns an AI-generated HTML deck into an editable .pptx.',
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
            ru: 'Редактор изображений на Rust для тех, кто автоматизирует.',
            en: 'An image editor in Rust for people who automate.',
        },
        tags: ['Rust', 'Image', 'CLI'],
    },
    {
        id: 'warcube',
        title: 'WarCube',
        url: 'https://github.com/Aver005/warcube-web',
        image: '/projects/warcube.webp',
        description: {
            ru: '2D тактический шутер на выживание: кубический боец против волн врагов в разрушаемом окружении. Phaser 3, React и процедурная генерация уровней.',
            en: 'A 2D tactical survival shooter: a cube warrior against waves of enemies in destructible arenas. Phaser 3, React and procedural level generation.',
        },
        summary: {
            ru: '2D тактический шутер: кубический боец против волн врагов.',
            en: 'A 2D tactical shooter: a cube warrior against waves of enemies.',
        },
        tags: ['Game', 'Phaser', 'React'],
    },
    {
        id: 'pocacall',
        title: 'Pocacall',
        url: 'https://pocacall.kiviuly.ru',
        image: '/projects/pocacall.webp',
        description: {
            ru: 'Платформа для видеозвонков без регистрации: зашёл по ссылке — и уже в комнате. Отзывчивый интерфейс, WebRTC под капотом.',
            en: 'A video-call platform with zero sign-up: open the link and you are in the room. Responsive UI, WebRTC under the hood.',
        },
        summary: {
            ru: 'Видеозвонки без регистрации: открыл ссылку — и в комнате.',
            en: 'Video calls with zero sign-up: open the link and you are in.',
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
            ru: 'Автоматизированные студии звукозаписи: сайт, бронь, личный кабинет.',
            en: 'Automated recording studios: website, booking, client dashboard.',
        },
        tags: ['Platform', 'Booking', 'UI/UX'],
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
                ru: 'Терминальный ИИ-агент на TypeScript и Bun: 31+ инструмент, MCP и ACP.',
                en: 'A terminal AI agent in TypeScript and Bun: 31+ tools, MCP and ACP.',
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
                ru: 'Тот же агент, переписанный на Rust, с богатым TUI на Ratatui.',
                en: 'The same agent rewritten in Rust, with a rich Ratatui TUI.',
            },
            tags: ['AI', 'CLI', 'Rust'],
        },
    ],
}
