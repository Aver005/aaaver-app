import type { Locale } from '@/shared/i18n'
import { SITE } from './site'

export const ORIGIN = `https://${SITE.domain}`

export interface PageMeta {
    path: string
    title: string
    description: string
    ogLocale: string
}

/**
 * Язык живёт в адресе: `/` — русская версия, `/en/` — английская.
 * Отсюда берут head и пререндер при сборке, и клиент при переключении языка.
 */
export const PAGES: Record<Locale, PageMeta> = {
    ru: {
        path: '/',
        title: 'Артемий Аверьянов — фронтенд, fullstack, Rust и геймдев',
        description:
            'Артемий Аверьянов — старший фронтенд-разработчик. React, TypeScript, Bun, Rust и Godot. Довожу идеи до продукта: веб-сервисы, инструменты для разработчиков и свои игры.',
        ogLocale: 'ru_RU',
    },
    en: {
        path: '/en/',
        title: 'Artemiy Averyanov — Front-end, Full-stack, Rust & Game Dev',
        description:
            'Artemiy Averyanov — senior front-end developer. React, TypeScript, Bun, Rust and Godot. I take ideas all the way to product: web services, developer tools and my own games.',
        ogLocale: 'en_US',
    },
}

/** Политика обработки персональных данных: 152-ФЗ, ст. 18.1, ч. 2 */
export const PRIVACY: Record<Locale, PageMeta> = {
    ru: {
        path: '/privacy/',
        title: 'Политика обработки персональных данных — aaaver.ru',
        description:
            'Какие персональные данные собирает форма обратной связи на aaaver.ru, зачем, как долго хранит и как их удалить.',
        ogLocale: 'ru_RU',
    },
    en: {
        path: '/en/privacy/',
        title: 'Personal Data Processing Policy — aaaver.ru',
        description:
            'What personal data the contact form on aaaver.ru collects, why, how long it is kept, and how to have it deleted.',
        ogLocale: 'en_US',
    },
}

export const LOCALES = Object.keys(PAGES) as Locale[]

export function localeFromPath(pathname: string): Locale {
    return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'ru'
}

export function isPrivacyPath(pathname: string): boolean {
    return /^(\/en)?\/privacy\/?$/.test(pathname)
}

/** Страницы, к которым относится адрес: смена языка остаётся на той же странице */
export function pagesForPath(pathname: string): Record<Locale, PageMeta> {
    return isPrivacyPath(pathname) ? PRIVACY : PAGES
}
