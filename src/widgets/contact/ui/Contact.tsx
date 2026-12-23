import { ContactForm } from '@/features/contact-form'
import { useDecor } from '@/entities/decor'
import { useI18n } from '@/shared/i18n'
import { SITE } from '@/shared/config/site'
import { Lock, Thread } from '@/shared/ui'

const CHANNELS = [
    { id: 'telegram', label: `Telegram / ${SITE.telegramHandle}`, href: SITE.telegram },
    { id: 'email', label: SITE.email, href: `mailto:${SITE.email}` },
    { id: 'github', label: 'GitHub / Aver005', href: SITE.github },
] as const

/** Нить слева спускается к форме и завивается в локон под ней; в праздник её может закончить украшение темы */
export function Contact() {
    const { t } = useI18n()
    const Finale = useDecor().theme?.Finale ?? Lock

    return (
        <section id="contact" className="tone">
            <div className="wrap threaded">
                <Thread end={<Finale />} />
                <div className="threaded-body pb-37.5">
                    <h2 className="text-[clamp(2.5rem,6.4vw,5.5rem)] leading-none font-[250] tracking-[-0.04em]">
                        {t.contact.title}
                    </h2>
                    <p className="mt-4.5 max-w-[34em] text-[15px] text-balance text-mut min-[900px]:text-base">
                        {t.contact.subtitle}
                    </p>
                    <div className="mt-[clamp(56px,9vh,104px)] grid gap-14 min-[900px]:grid-cols-[.8fr_1fr] min-[900px]:gap-22">
                        <div className="grid content-start gap-2.5 text-[17px]">
                            <p className="lab">{t.contact.channelsLabel}</p>
                            {CHANNELS.map(({ id, label, href }) => (
                                <a
                                    key={id}
                                    href={href}
                                    className="w-max max-w-full hover:wave focus-visible:wave"
                                    {...(id !== 'email' && { target: '_blank', rel: 'noopener noreferrer' })}
                                >
                                    {label}
                                </a>
                            ))}
                        </div>
                        <ContactForm />
                    </div>
                </div>
            </div>
        </section>
    )
}
