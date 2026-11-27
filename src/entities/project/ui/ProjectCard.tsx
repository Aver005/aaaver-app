import { useI18n } from '@/shared/i18n'
import { cn } from '@/shared/lib/cn'
import { projectLink } from '../model/link'
import type { Project } from '../model/types'

interface ProjectCardProps {
    project: Project
    liveSites: ReadonlySet<string>
}

/** Карточка: чёрно-белый снимок, цвет проявляется при наведении */
export function ProjectCard({ project, liveSites }: ProjectCardProps) {
    const { locale, t } = useI18n()
    const link = projectLink(project, liveSites)
    const external = link !== null && !link.url.startsWith('/')

    const body = (
        <>
            <span
                className={cn(
                    'relative mb-3.5 block aspect-16/10 overflow-hidden rounded-[14px] border border-hair bg-fg/7',
                    project.wide && 'min-[760px]:aspect-16/5',
                )}
            >
                {project.image ? (
                    <>
                        <img
                            src={project.image}
                            alt=""
                            width={1600}
                            height={1000}
                            loading="lazy"
                            className="absolute inset-0 size-full object-cover grayscale"
                        />
                        <img
                            src={project.image}
                            alt=""
                            loading="lazy"
                            className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-200 ease-linear group-hover:opacity-100 group-focus-visible:opacity-100"
                        />
                    </>
                ) : (
                    <span
                        aria-hidden="true"
                        className="absolute inset-0 grid place-items-center px-6 text-center text-[clamp(2rem,4.4vw,3.5rem)] leading-none font-[250] tracking-[-0.04em] text-mut"
                    >
                        {project.title}
                    </span>
                )}
            </span>
            <span className="flex items-baseline justify-between text-[clamp(1.5rem,2.3vw,2rem)] leading-[1.2] font-[350] tracking-[-0.02em]">
                <b className="font-[inherit] group-hover:wave group-focus-visible:wave">{project.title}</b>
                {link && (
                    <i aria-hidden="true" className="text-[0.8em] not-italic">
                        {external ? '↗' : '→'}
                    </i>
                )}
            </span>
            <span className="text-[15px] text-mut">{project.summary[locale]}</span>
            <span className="lab mt-1.5">{project.tags.join(' / ')}</span>
        </>
    )

    const className = cn('group grid content-start gap-1.5', project.wide && 'min-[760px]:col-span-2')
    if (!link) return <div className={className}>{body}</div>

    return (
        <a
            href={link.url}
            className={className}
            aria-label={`${project.title}: ${link.kind === 'repo' ? t.projects.visitRepo : t.projects.visitSite}`}
            {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
        >
            {body}
        </a>
    )
}
