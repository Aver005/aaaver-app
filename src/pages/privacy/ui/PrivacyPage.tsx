import { ArrowLeft } from 'lucide-react'
import { LocaleSwitch } from '@/features/locale-switch'
import { PAGES } from '@/shared/config/seo'
import { useI18n } from '@/shared/i18n'

export function PrivacyPage() {
    const { locale, t } = useI18n()

    return (
        <>
            <header className="border-b hairline">
                <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
                    <a
                        href={PAGES[locale].path}
                        className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-paper-dim transition-colors hover:text-paper"
                    >
                        <ArrowLeft size={14} />
                        {t.privacy.back}
                    </a>
                    <LocaleSwitch />
                </nav>
            </header>

            <main id="top" className="mx-auto w-full max-w-3xl px-5 pt-14 sm:px-8 sm:pt-20">
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-ember">{t.privacy.kicker}</p>
                <h1 className="mt-4 font-display text-3xl leading-tight font-semibold text-paper sm:text-5xl">
                    {t.privacy.title}
                </h1>
                <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.18em] text-paper-faint">
                    {t.privacy.updated}
                </p>
                <p className="mt-8 leading-relaxed text-paper-dim">{t.privacy.lead}</p>

                <div className="mt-12 flex flex-col gap-10">
                    {t.privacy.sections.map((section, i) => (
                        <section key={section.title} className="border-t hairline pt-6">
                            <h2 className="flex items-baseline gap-4 font-display text-xl font-semibold text-paper sm:text-2xl">
                                <span className="font-mono text-xs tracking-[0.3em] text-ember">
                                    {String(i + 1).padStart(2, '0')}
                                </span>
                                {section.title}
                            </h2>
                            <div className="mt-4 flex flex-col gap-3 leading-relaxed text-paper-dim">
                                {section.paragraphs?.map((text) => <p key={text}>{text}</p>)}
                                {section.list && (
                                    <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-ember/70">
                                        {section.list.map((item) => (
                                            <li key={item}>{item}</li>
                                        ))}
                                    </ul>
                                )}
                                {section.after && <p>{section.after}</p>}
                            </div>
                        </section>
                    ))}
                </div>
            </main>
        </>
    )
}
