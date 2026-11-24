import { LocaleSwitch } from '@/features/locale-switch'
import { PAGES } from '@/shared/config/seo'
import { useI18n } from '@/shared/i18n'
import { CurlIcon } from '@/shared/ui'

export function PrivacyPage() {
    const { locale, t } = useI18n()

    return (
        <>
            <header className="wrap flex h-18 items-center justify-between border-b border-hair">
                <a href={PAGES[locale].path} className="flex items-center gap-2 text-sm hover:wave">
                    <CurlIcon className="text-[17px]" />← {t.privacy.back}
                </a>
                <LocaleSwitch />
            </header>

            <main id="top" className="wrap max-w-3xl pt-14 pb-28 sm:pt-20">
                <p className="lab">{t.privacy.kicker}</p>
                <h1 className="mt-4 text-3xl leading-tight font-[250] tracking-[-0.03em] sm:text-5xl">
                    {t.privacy.title}
                </h1>
                <p className="lab mt-4">{t.privacy.updated}</p>
                <p className="mt-8 leading-relaxed text-mut">{t.privacy.lead}</p>

                <div className="mt-12 flex flex-col gap-10">
                    {t.privacy.sections.map((section) => (
                        <section key={section.title} className="border-t border-hair pt-6">
                            <h2 className="text-xl font-light sm:text-2xl">{section.title}</h2>
                            <div className="mt-4 flex flex-col gap-3 leading-relaxed text-mut">
                                {section.paragraphs?.map((text) => <p key={text}>{text}</p>)}
                                {section.list && (
                                    <ul className="flex list-disc flex-col gap-1.5 pl-5">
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
