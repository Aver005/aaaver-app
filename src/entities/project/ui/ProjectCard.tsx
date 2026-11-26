import { useI18n } from '@/shared/i18n'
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
            <span className="relative mb-3.5 block aspect-16/10 overflow-hidden rounded-[14px] border border-hair bg-[#eee]">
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

    const className = 'group grid content-start gap-1.5'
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
