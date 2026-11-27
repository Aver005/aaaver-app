import { useState } from 'react'
import { useI18n } from '@/shared/i18n'
import { cn } from '@/shared/lib/cn'
import { projectLink } from '../model/link'
import type { Project } from '../model/types'
import { TrailerDialog } from './TrailerDialog'

interface ProjectCardProps {
    project: Project
    liveSites: ReadonlySet<string>
}

/** Карточка: чёрно-белый снимок, цвет проявляется при наведении */
export function ProjectCard({ project, liveSites }: ProjectCardProps) {
    const { locale, t } = useI18n()
    const [watching, setWatching] = useState(false)
    const trailer = project.trailer
    // Снимок с трейлером — кнопка, а кнопку нельзя вкладывать в ссылку: такая карточка без ссылки
    const link = trailer ? null : projectLink(project, liveSites)
    const external = link !== null && !link.url.startsWith('/')
    const Picture = trailer ? 'button' : 'span'

    const body = (
        <>
            <Picture
                {...(trailer && {
                    type: 'button' as const,
                    onClick: () => setWatching(true),
                    'aria-label': `${project.title}: ${t.projects.trailer}`,
                })}
                className={cn(
                    'relative mb-3.5 block aspect-16/10 overflow-hidden rounded-[14px] border border-hair bg-fg/7',
                    project.wide && 'min-[760px]:aspect-16/5',
                    trailer && 'w-full cursor-pointer p-0 text-left',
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
                {trailer && (
                    <span className="absolute bottom-3.5 left-3.5 flex items-center gap-2 rounded-full bg-white py-2 pr-3.5 pl-3 text-xs text-[#0a0a0a]">
                        <span aria-hidden="true">▶</span>
                        {t.projects.trailer}
                    </span>
                )}
            </Picture>
            {watching && trailer && (
                <TrailerDialog title={project.title} trailer={trailer} onClose={() => setWatching(false)} />
            )}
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
