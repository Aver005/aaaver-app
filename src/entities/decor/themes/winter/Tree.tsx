import { useRef, type CSSProperties } from 'react'
import { useI18n, type Locale } from '@/shared/i18n'
import { DESKTOP, useMedia } from '@/shared/lib/media'
import { restBelow, smooth, useScrollFrame } from '@/shared/lib/scroll'

interface Shape {
    /** ось нити и радиус поворотов: те же числа, что у `--lw` и `--r` в стилях */
    axis: number
    turn: number
    /** ось ёлки, высота кроны и ствола, радиус нижнего витка, число витков, радиус локона на верхушке */
    at: number
    height: number
    trunk: number
    radius: number
    coils: number
    tip: number
}

const LARGE: Shape = { axis: 1, turn: 28, at: 216, height: 290, trunk: 44, radius: 112, coils: 7.5, tip: 17 }
const SMALL: Shape = { axis: 26 / 42, turn: 10, at: 74, height: 92, trunk: 16, radius: 40, coils: 5.5, tip: 7 }

/** Одна линия: нить уходит по полу вправо, поднимается стволом, свивается конусом и кончается локоном */
function outline({ axis, turn, at, height, trunk, radius, coils, tip }: Shape) {
    const floor = turn - 0.75
    const base = floor - trunk
    const bend = turn / 2
    const points: [number, number][] = []
    const STEPS = 520
    for (let i = 0; i <= STEPS; i++) {
        const t = i / STEPS
        const angle = t * coils * Math.PI * 2
        const r = radius * (1 - t) ** 0.92 * Math.min(1, t * 9)
        points.push([at + r * Math.sin(angle), base - height * t + r * 0.24 * Math.cos(angle)])
    }
    const top = base - height
    for (let i = 1; i <= 70; i++) {
        const t = i / 70
        const angle = Math.PI / 2 - t * Math.PI * 3.5
        const r = tip * (1 - 0.86 * t)
        points.push([at + Math.cos(angle) * r, top - tip + Math.sin(angle) * r])
    }
    const start = `M${axis} -1.5V${floor - turn}A${turn} ${turn} 0 0 0 ${axis + turn} ${floor}`
    const rise = `H${at - bend}A${bend} ${bend} 0 0 0 ${at} ${floor - bend}V${base}`
    return start + rise + points.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join('')
}

/** Силуэт ёлки с запасом: в саму линию толщиной 1.5px не попасть ни мышью, ни пальцем */
function silhouette({ turn, at, height, trunk, radius, tip }: Shape) {
    const base = turn - trunk
    const top = base - height - tip * 2 - 6
    const left = at - radius - 8
    const points = [[at, top], [at + radius + 8, base + 8], [at + 14, turn], [at - 14, turn], [left, base + 8]]
    const clip = points.map(([x, y]) => `${x - left}px ${y - top}px`).join(', ')
    const link: CSSProperties = { left, width: (at - left) * 2, height: turn - top, clipPath: `polygon(${clip})` }
    return { points: points.join(' '), link }
}

const HREF = 'https://awards.aaaver.ru/'
const LABEL: Record<Locale, string> = {
    ru: 'CURLY AWARDS 2026, итоги года',
    en: 'CURLY AWARDS 2026, the year in review',
}

const AREAS = { large: silhouette(LARGE), small: silhouette(SMALL) }
const PATHS = { large: outline(LARGE), small: outline(SMALL) }

const GROW_SECONDS = 3.4
const FOLD_SECONDS = 1.2
/** за сколько пикселей до низа страницы ёлка начинает расти */
const NEAR = 140

/**
 * Ёлка вместо локона на конце нити: растёт, когда страница долистана, и складывается при прокрутке вверх.
 * Выросшая ёлка — ссылка на итоги года. Ссылка лежит поверх рисунка: Safari не ловит нажатия за рамкой svg.
 */
export function Tree() {
    const { locale } = useI18n()
    const link = useRef<HTMLAnchorElement>(null)
    const path = useRef<SVGPathElement>(null)
    const s = useRef({ grown: 0, goal: 0, raf: 0, last: 0 })
    const size = useMedia(DESKTOP) ? 'large' : 'small'

    const draw = () => {
        if (path.current) path.current.style.strokeDashoffset = String(1 - smooth(s.current.grown))
        // пока ёлки не видно, её место не должно ловить нажатия
        if (link.current) link.current.style.pointerEvents = s.current.grown > 0.5 ? '' : 'none'
    }

    const step = (now: number) => {
        const st = s.current
        st.raf = 0
        const dt = Math.min((now - st.last) / 1000 || 0.016, 0.05)
        st.last = now
        st.grown =
            st.goal > st.grown ? Math.min(1, st.grown + dt / GROW_SECONDS) : Math.max(0, st.grown - dt / FOLD_SECONDS)
        draw()
        if (st.grown !== st.goal) st.raf = requestAnimationFrame(step)
    }

    useScrollFrame((viewport) => {
        const st = s.current
        st.goal = restBelow(viewport) < NEAR ? 1 : 0
        draw()
        if (st.goal === st.grown || st.raf) return
        st.last = 0
        st.raf = requestAnimationFrame(step)
    }, true)

    return (
        <>
            <a
                ref={link}
                href={HREF}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={LABEL[locale]}
                title={LABEL[locale]}
                className="finale-link"
                style={AREAS[size].link}
            />
            <svg className="finale" aria-hidden="true">
                <polygon points={AREAS[size].points} />
                <path ref={path} pathLength={1} d={PATHS[size]} />
            </svg>
        </>
    )
}
