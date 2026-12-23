import { useI18n, type Locale } from '@/shared/i18n'

const DAY = 864e5

/** «9 дней», «9 days»: форму слова выбирает браузер */
const days = (n: number, locale: Locale) =>
    new Intl.NumberFormat(locale, { style: 'unit', unit: 'day', unitDisplay: 'long' }).format(n)

const TEXT: Record<Locale, { left: (n: string) => string; eve: string; done: string }> = {
    ru: { left: (n) => `до Нового года ${n}`, eve: 'Новый год уже этой ночью', done: 'с Новым годом!' },
    en: { left: (n) => `${n} until New Year`, eve: 'New Year is tonight', done: 'Happy New Year!' },
}

/** Дни считаются по календарю посетителя; первые две недели января — поздравление */
function message(now: Date, locale: Locale) {
    const text = TEXT[locale]
    if (now.getMonth() === 0 && now.getDate() <= 14) return text.done
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
    const left = (Date.UTC(now.getFullYear() + 1, 0, 1) - today) / DAY
    return left === 1 ? text.eve : text.left(days(left, locale))
}

export function Countdown() {
    const { locale } = useI18n()
    return (
        <p className="lab flex items-center gap-2.5">
            <svg viewBox="-5 -5 10 10" aria-hidden="true" className="size-2 flex-none overflow-visible">
                <path d="M0-5V5M-4.3-2.5L4.3 2.5M4.3-2.5L-4.3 2.5" stroke="currentColor" strokeWidth={1.3} />
            </svg>
            {message(new Date(), locale)}
        </p>
    )
}
