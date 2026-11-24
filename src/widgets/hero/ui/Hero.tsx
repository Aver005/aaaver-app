import { useRef } from 'react'
import { useI18n } from '@/shared/i18n'
import { clamp01, useScrollFrame } from '@/shared/lib/scroll'
import { SpiralPath } from '@/shared/ui'

/** Первый экран: при прокрутке локон стирается, а линия под экраном вытягивается */
export function Hero() {
    const { t } = useI18n()
    const section = useRef<HTMLElement>(null)
    const spiral = useRef<SVGPathElement>(null)
    const line = useRef<HTMLElement>(null)

    useScrollFrame((viewport) => {
        if (!section.current || !spiral.current || !line.current) return
        spiral.current.style.strokeDashoffset = String(-clamp01(scrollY / (viewport * 0.5)))
        const p = clamp01(scrollY / (section.current.offsetHeight - viewport * 0.4))
        line.current.style.transform = `scaleX(${p})`
    }, true)

    return (
        <section ref={section} id="top" className="tone">
            <div className="wrap flex min-h-svh flex-col justify-end pt-30 pb-[clamp(40px,7vh,80px)]">
                <div className="spiral top-22 bottom-0" aria-hidden="true">
                    <SpiralPath pathRef={spiral} />
                    <i className="tail" />
                </div>
                <p className="lab">{t.hero.kicker}</p>
                <h1 className="mt-3.5 mb-5.5 text-[clamp(3rem,8.6vw,7.75rem)] leading-none font-[250] tracking-[-0.04em]">
                    {t.hero.firstName}
                    <br />
                    {t.hero.lastName}
                </h1>
                <p className="max-w-[min(26em,calc(100%-20px))] text-[clamp(1rem,1.5vw,1.3rem)] text-balance">
                    {t.hero.lede}
                </p>
                <p className="lab mt-6.5 flex items-center gap-2.5 before:size-1.75 before:rounded-full before:bg-fg">
                    {t.hero.status}
                </p>
                <i
                    ref={line}
                    aria-hidden="true"
                    className="absolute inset-x-(--pad) bottom-0 h-[1.5px] origin-right bg-current [transform:scaleX(0)]"
                />
            </div>
        </section>
    )
}
