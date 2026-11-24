import { useI18n } from '@/shared/i18n'
import { Coil } from '@/shared/ui'
import { PROJECTS, SIBLINGS, ProjectCard } from '@/entities/project'
import { useLiveSites } from '../model/useLiveSites'

export function Projects() {
    const { t } = useI18n()
    const liveSites = useLiveSites()

    return (
        <section id="projects" className="tone py-[clamp(88px,13vh,168px)]">
            <div className="wrap">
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
                    <p className="lab -mb-7 flex items-center gap-4 min-[760px]:col-span-full">
                        <span>{t.projects.pair}</span>
                        <Coil className="min-w-8 flex-1" />
                        <span>{t.projects.pairNote}</span>
                    </p>
                    {SIBLINGS.brothers.map((project) => (
                        <ProjectCard key={project.id} project={project} liveSites={liveSites} />
                    ))}
                </div>
            </div>
        </section>
    )
}
