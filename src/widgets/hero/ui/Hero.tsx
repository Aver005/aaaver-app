import { useRef } from 'react'
import { useDecor } from '@/entities/decor'
import { useI18n } from '@/shared/i18n'
import { clamp01, useScrollFrame } from '@/shared/lib/scroll'
import { SpiralPath, Tail } from '@/shared/ui'
import { HeroHead } from './HeroHead'
import { HeroLines } from './HeroLines'

/** Первый экран: на телефоне локон, на широком экране бюст; линия под экраном уходит за левый край и возвращается справа */
export function Hero() {
    const { t } = useI18n()
    const Note = useDecor().theme?.HeroNote
    const spiral = useRef<SVGPathElement>(null)

    useScrollFrame((viewport) => {
        if (!spiral.current) return
        spiral.current.style.strokeDashoffset = String(-clamp01(scrollY / (viewport * 0.5)))
    }, true)

    // линии тянутся до краёв экрана; всё, что шире, обрезаем по секции, чтобы не было прокрутки вбок
    return (
        <section id="top" className="tone overflow-x-clip">
            <div className="wrap flex min-h-svh flex-col justify-end pt-30 pb-[clamp(40px,7vh,80px)]">
                <div className="spiral top-22 bottom-0 min-[900px]:hidden" aria-hidden="true">
                    <SpiralPath pathRef={spiral} />
                    {/* без скрипта хвост стоит сам; со скриптом его рисует левая ветка HeroLines */}
                    <Tail />
                </div>
                <p className="lab">{t.hero.kicker}</p>
                {/* интервал 0.86: при 1 строки имени расходились; меньше 0.86 хвост «р» почти касается второй строки */}
                <h1 className="mt-3.5 mb-5.5 text-[clamp(3rem,8.6vw,7.75rem)] leading-[0.86] font-[250] tracking-[-0.03em]">
                    {t.hero.firstName}
                    <br />
                    {t.hero.lastName}
                </h1>
                <p className="max-w-[min(26em,calc(100%-20px))] text-[clamp(1rem,1.5vw,1.3rem)] text-balance">
                    {t.hero.lede}
                </p>
                <div className="relative mt-6.5">
                    <p className="lab online flex items-center gap-2.5">{t.hero.status}</p>
                    {/* вне потока: строка появляется после загрузки и не должна сдвинуть имя */}
                    {Note && (
                        <div className="absolute top-full left-0 pt-1.5 whitespace-nowrap">
                            <Note />
                        </div>
                    )}
                </div>
                <HeroHead />
                <HeroLines />
            </div>
        </section>
    )
}

