import { useRef, useState, type Ref } from 'react'
import { useI18n } from '@/shared/i18n'
import { cn } from '@/shared/lib/cn'
import { useScrollFrame } from '@/shared/lib/scroll'
import { findCut, glideToTop, sever } from '../model/cut'

/** от центра ножниц до места, где сходятся лезвия, при размере 40px */
const REACH = 8.3
/** на сколько градусов сходится каждое лезвие */
const BITE = 28

/**
 * Круглая кнопка «наверх» для мыши: ножницы летят к локону, который ведёт читателя,
 * срезают его у верхней видимой точки, и страница плавно поднимается к началу.
 */
export function CutToTop() {
    const { t } = useI18n()
    const button = useRef<HTMLButtonElement>(null)
    const fly = useRef<HTMLSpanElement>(null)
    const upper = useRef<SVGGElement>(null)
    const lower = useRef<SVGGElement>(null)
    const busy = useRef(false)
    const [shown, setShown] = useState(false)
    const [inverted, setInverted] = useState(false)
    const [cutting, setCutting] = useState(false)

    useScrollFrame((viewport) => {
        setShown(scrollY > viewport * 0.5)
        const rect = button.current?.getBoundingClientRect()
        if (!rect || rect.height === 0) return
        const y = rect.top + rect.height / 2
        let dark = false
        for (const el of document.querySelectorAll('[data-dark]')) {
            const r = el.getBoundingClientRect()
            if (r.top <= y && r.bottom > y) dark = true
        }
        setInverted(dark)
    })

    const cut = async () => {
        const [btn, el, a, b] = [button.current, fly.current, upper.current, lower.current]
        if (busy.current || !btn || !el || !a || !b) return
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
            scrollTo({ top: 0, behavior: 'instant' })
            return
        }
        busy.current = true
        // кнопка прячется на всё время среза и подъёма
        setCutting(true)

        const target = findCut(innerHeight)
        const r = btn.getBoundingClientRect()
        const home = `translate(${r.left + r.width / 2}px, ${r.top + r.height / 2}px) rotate(-90deg)`
        // к линии слева ножницы подходят справа, остриём влево, и наоборот
        const dir = target && target.x < innerWidth / 2 ? -1 : 1
        const at = target
            ? `translate(${target.x - dir * REACH}px, ${target.y}px) rotate(${dir > 0 ? 0 : -180}deg)`
            : home
        const hold = { fill: 'forwards' } as const

        const there = el.animate(
            [
                { transform: home, opacity: 1 },
                { transform: at, opacity: 1 },
            ],
            { duration: target ? 420 : 0, easing: 'cubic-bezier(.3, .1, .2, 1)', ...hold },
        )
        await there.finished

        const bite = [a, b].map((blade, i) =>
            blade.animate(
                { transform: ['rotate(0deg)', `rotate(${i ? -BITE : BITE}deg)`] },
                { duration: 110, easing: 'ease-in', ...hold },
            ),
        )
        await bite[0].finished

        const regrow = target ? sever(target) : () => {}
        const glide = glideToTop().then(regrow)
        // ножницы в кнопку не возвращаются: гаснут у среза
        const fade = el.animate(
            [
                { transform: at, opacity: 1 },
                { transform: at, opacity: 0 },
            ],
            { duration: 260, delay: 120, ...hold },
        )
        await Promise.all([fade.finished, glide])

        for (const animation of [there, fade, ...bite]) animation.cancel()
        setCutting(false)
        busy.current = false
    }

    const visible = shown && !cutting

    return (
        <>
            <button
                ref={button}
                type="button"
                onClick={cut}
                aria-label={t.footer.top}
                title={t.footer.top}
                inert={!visible}
                className={cn(
                    'cut-btn bg-(--cb) text-(--cf) transition-[opacity,translate] duration-200',
                    inverted ? '[--cb:#fff] [--cf:#0a0a0a]' : '[--cb:#0a0a0a] [--cf:#fff]',
                    visible ? 'opacity-100' : 'translate-y-3 opacity-0',
                    cutting && 'cutting',
                )}
            >
                <Scissors className="size-5.5 -rotate-90" />
            </button>
            <span ref={fly} className="cut-fly" aria-hidden="true">
                <Scissors upper={upper} lower={lower} />
            </span>
        </>
    )
}

/** Ножницы остриём вправо; половинки вращаются вокруг винта в центре (12, 12) */
function Scissors({
    className,
    upper,
    lower,
}: {
    className?: string
    upper?: Ref<SVGGElement>
    lower?: Ref<SVGGElement>
}) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('scissors', className)}>
            <g ref={upper}>
                <circle cx="5.5" cy="16.5" r="2.7" />
                <path d="M7.7 15L20.8 5.9" />
            </g>
            <g ref={lower}>
                <circle cx="5.5" cy="7.5" r="2.7" />
                <path d="M7.7 9L20.8 18.1" />
            </g>
        </svg>
    )
}
