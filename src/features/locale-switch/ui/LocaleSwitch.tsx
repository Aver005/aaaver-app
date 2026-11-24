import { Link, useLocation } from 'react-router'
import { useI18n, type Locale } from '@/shared/i18n'
import { LOCALES, pagesForPath } from '@/shared/config/seo'
import { cn } from '@/shared/lib/cn'

/** Настоящие ссылки на обе языковые версии: их видят поисковики, работает средняя кнопка */
export function LocaleSwitch({ className }: { className?: string }) {
    const { locale, t } = useI18n()
    const { pathname, hash } = useLocation()
    const pages = pagesForPath(pathname)

    return (
        <div
            role="group"
            aria-label={t.nav.language}
            className={cn('flex rounded-full border border-current/40 p-0.75', className)}
        >
            {LOCALES.map((target: Locale) => (
                <Link
                    key={target}
                    to={{ pathname: pages[target].path, hash }}
                    hrefLang={target}
                    lang={target}
                    aria-current={target === locale ? 'true' : undefined}
                    aria-label={target === locale ? undefined : t.nav.localeSwitch}
                    className="rounded-full px-2.5 py-1.5 text-xs uppercase aria-[current]:bg-(--cf) aria-[current]:text-(--cb)"
                >
                    {target}
                </Link>
            ))}
        </div>
    )
}
