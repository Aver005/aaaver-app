import { useRef } from 'react'
import { useI18n } from '@/shared/i18n'
import { SITE } from '@/shared/config/site'
import { clamp01, useScrollFrame } from '@/shared/lib/scroll'
import { SpiralPath, Tail } from '@/shared/ui'
import { RepoRow } from '@/entities/repo'
import { useRepos } from '../model/useRepos'

/** Чёрный экран: локон свивается обратно, под ним тезис и живые репозитории с GitHub */
export function Code() {
    const { t } = useI18n()
    const repos = useRepos(8)
    const section = useRef<HTMLElement>(null)
    const spiral = useRef<SVGPathElement>(null)
    const tail = useRef<SVGLineElement>(null)

    useScrollFrame((viewport) => {
        if (!section.current || !spiral.current || !tail.current) return
        const p = clamp01((viewport * 0.9 - section.current.getBoundingClientRect().top) / (viewport * 0.7))
        tail.current.style.strokeDashoffset = String(1 - clamp01(p / 0.2))
        spiral.current.style.strokeDashoffset = String(clamp01((p - 0.2) / 0.8) - 1)
    }, true)

    return (
        <section ref={section} id="code" data-dark="" className="tone tone-dark pb-[clamp(88px,13vh,168px)]">
            <div className="wrap pt-52 min-[900px]:pt-[clamp(120px,18vh,200px)]">
                <div className="spiral up" aria-hidden="true">
                    <SpiralPath pathRef={spiral} />
                    <Tail lineRef={tail} />
                </div>
                <div className="min-[900px]:max-w-[64%]">
                    <h2 className="text-[clamp(2.5rem,6.4vw,5.5rem)] leading-none font-[250] tracking-[-0.04em]">
                        {t.code.title}
                    </h2>
                    <p className="mt-4.5 max-w-[34em] text-[15px] text-balance text-mut min-[900px]:text-base">
                        {t.code.subtitle}
                    </p>
                </div>
                <h3 className="lab mt-[clamp(48px,8vh,88px)] mb-3.5">{t.code.repos}</h3>
                <ul className="grid gap-x-12 min-[760px]:grid-cols-2">
                    {repos.map((repo) => (
                        <RepoRow key={repo.name} repo={repo} />
                    ))}
                </ul>
                <a
                    href={SITE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wave mt-4.5 inline-block text-sm"
                >
                    {t.code.viewAll} ↗
                </a>
            </div>
        </section>
    )
}
