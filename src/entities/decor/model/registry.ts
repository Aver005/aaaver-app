import type { L10n } from '@/shared/i18n'
import type { DecorTheme } from './types'

interface Entry {
    id: string
    label: L10n
    /** первый и последний день, «ММ-ДД»; сезон может переходить через Новый год */
    season: [string, string]
    load(): Promise<DecorTheme>
}

/** Новая тема — папка в `themes/` и строка здесь. Код темы грузится, только когда она включена */
export const THEMES: Entry[] = [
    {
        id: 'winter',
        label: { ru: 'Зима', en: 'Winter' },
        season: ['12-15', '01-14'],
        load: () => import('../themes/winter').then((m) => m.winter),
    },
]

/** режимы помимо имени темы */
export const AUTO = 'auto'
export const OFF = 'off'

function inSeason([from, to]: Entry['season'], today: Date) {
    const day = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    return from <= to ? from <= day && day <= to : day >= from || day <= to
}

/** Неизвестный режим — это выключено: тему могли убрать из кода, а в базе имя осталось */
export function pickTheme(mode: string, today: Date): Entry | null {
    if (mode === AUTO) return THEMES.find((theme) => inSeason(theme.season, today)) ?? null
    return THEMES.find((theme) => theme.id === mode) ?? null
}
