import { useI18n } from '@/shared/i18n'
import { Thread } from '@/shared/ui'
import { JOBS } from '@/entities/experience'
import { SKILL_GROUPS } from '@/entities/skill'

interface StopProps {
    period: string
    title: string
    role: string
    summary: string
}

/** Строки как в таблице: линейка сверху, три колонки по центру строки; узел нити на уровне даты */
function Stop({ period, title, role, summary }: StopProps) {
    return (
        <li className="grid gap-1.5 border-t border-hair py-7 min-[900px]:grid-cols-[200px_1fr_1.2fr] min-[900px]:items-center min-[900px]:gap-x-8">
            <p className="lab knot relative">{period}</p>
            <h3 className="text-[clamp(1.9rem,3.4vw,2.75rem)] leading-none font-[250] tracking-[-0.03em]">{title}</h3>
            <div className="grid gap-1">
                <p className="text-[15px] font-medium">{role}</p>
                <p className="text-[15px] text-mut">{summary}</p>
            </div>
        </li>
    )
}

/** Путь по порядку: от первой работы к нынешней, затем вывод, числа и стек */
const CHRONOLOGY = [...JOBS].reverse()

export function Path() {
    const { locale, t } = useI18n()

    return (
        <section id="path" className="tone tone-grey">
            <div className="wrap threaded">
                <Thread />
                <div className="threaded-body">
                    <h2 className="text-[clamp(2.5rem,6.4vw,5.5rem)] leading-none font-[250] tracking-[-0.04em]">
                        {t.path.title}
                    </h2>
                    <p className="mt-4.5 max-w-[34em] text-[15px] text-balance text-mut min-[900px]:text-base">
                        {t.path.subtitle}
                    </p>

                    <ol className="mt-[clamp(56px,9vh,104px)] border-b border-hair">
                        {/* своё дело до первой работы: в JOBS не входит, чтобы не попасть в JSON-LD как место работы */}
                        <Stop
                            period={t.path.origin.years}
                            title={t.path.origin.title}
                            role={t.path.origin.role}
                            summary={t.path.origin.summary}
                        />
                        {CHRONOLOGY.map((job) => (
                            <Stop
                                key={job.id}
                                period={`${job.from} — ${job.to ?? t.path.present}`}
                                title={job.company[locale]}
                                role={job.role[locale]}
                                summary={job.summary[locale]}
                            />
                        ))}
                    </ol>

                    <div className="mt-[clamp(72px,12vh,136px)]">
                        <h3 className="max-w-[17em] text-[clamp(1.9rem,4vw,3.4rem)] leading-[1.08] font-[250] tracking-[-0.03em]">
                            {t.path.lesson}
                        </h3>
                        <p className="mt-4 max-w-[34em] text-[15px] text-balance text-mut min-[900px]:text-base">
                            {t.path.lessonNote}
                        </p>
                        <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-7 border-y border-hair py-7 min-[900px]:grid-cols-4">
                            {t.path.facts.map((fact) => (
                                <div key={fact.label}>
                                    <dt className="text-[clamp(2.2rem,4.4vw,3.75rem)] leading-none font-[250] tracking-[-0.04em]">
                                        {fact.value}
                                    </dt>
                                    <dd className="lab mt-2">{fact.label}</dd>
                                </div>
                            ))}
                        </dl>
                        <h4 className="lab mt-10">{t.path.stack}</h4>
                        <ul className="mt-3">
                            {SKILL_GROUPS.map((group) => (
                                <li
                                    key={group.id}
                                    className="grid gap-x-5 gap-y-0.5 border-b border-hair py-3 text-[15px] min-[900px]:grid-cols-[200px_1fr]"
                                >
                                    <span className="lab">{group.name[locale]}</span>
                                    <span>{group.items.join(', ')}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    )
}
