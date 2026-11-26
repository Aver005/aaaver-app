import { useI18n } from '@/shared/i18n'
import { PROJECTS, SIBLINGS, ProjectCard } from '@/entities/project'
import { useLiveSites } from '../model/useLiveSites'

/** По правому полю идёт отвес первого экрана (HeroLines), поэтому справа у секции поле */
export function Projects() {
    const { t } = useI18n()
    const liveSites = useLiveSites()

    return (
        <section id="projects" className="tone py-[clamp(88px,13vh,168px)]">
            {/* справа поле под отвес, такое же, как слева у секций с нитью */}
            <div className="wrap pr-[calc(var(--pad)+44px)] min-[900px]:pr-[calc(var(--pad)+112px)]">
                <h2 className="text-[clamp(2.5rem,6.4vw,5.5rem)] leading-none font-[250] tracking-[-0.04em]">
                    {t.projects.title}
                </h2>
                <p className="mt-4.5 max-w-[34em] text-[15px] text-balance text-mut min-[900px]:text-base">
                    {t.projects.subtitle}
                </p>
                <div className="mt-[clamp(48px,8vh,96px)] grid gap-x-8 gap-y-14 min-[760px]:grid-cols-2 min-[760px]:gap-x-10 min-[760px]:gap-y-18">
                    {PROJECTS.map((project) => (
                        <ProjectCard key={project.id} project={project} liveSites={liveSites} />
                    ))}
                    <PairArc title={t.projects.pair} note={t.projects.pairNote} />
                    {SIBLINGS.brothers.map((project) => (
                        <ProjectCard key={project.id} project={project} liveSites={liveSites} />
                    ))}
                </div>
            </div>
        </section>
    )
}

/** Дуга над парой: концы стоят на серединах карточек, отрицательный отступ съедает зазор сетки, подпись на вершине */
function PairArc({ title, note }: { title: string; note: string }) {
    return (
        <div className="relative col-span-full -mb-14 h-[clamp(112px,11vw,152px)] text-center min-[760px]:-mb-18">
            <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute inset-y-0 left-[8%] h-full w-[84%] overflow-visible min-[760px]:left-[calc((100%-40px)/4)] min-[760px]:w-[calc(50%+20px)]"
            >
                <path
                    d="M0 100C0 -20 100 -20 100 100"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    vectorEffect="non-scaling-stroke"
                />
            </svg>
            {/* подпись стоит на вершине дуги (10% высоты) и закрывает её фоном */}
            <div className="absolute top-[10%] left-1/2 -translate-1/2 bg-bg px-5 py-2">
                {/* не через lab: его font перекрывает размер из утилиты */}
                <p className="font-mono text-[clamp(15px,1.4vw,18px)] tracking-[0.06em] uppercase">{title}</p>
                <p className="lab mt-1 whitespace-nowrap">{note}</p>
            </div>
        </div>
    )
}
