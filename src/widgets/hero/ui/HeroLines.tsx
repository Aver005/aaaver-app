import { useEffect, useRef } from 'react'
import { clamp01, readingLine, useScrollFrame } from '@/shared/lib/scroll'

interface Branch {
    /** длина, видимая всегда (хвост с дугой у левой ветки) */
    fixed: number
    /** длина, которую дорисовывает фаза q первого экрана */
    phase: number
    /** отвес вниз от точки `from` (в координатах окна берётся при кадре) */
    drop: number
    total: number
}

const empty: Branch = { fixed: 0, phase: 0, drop: 0, total: 0 }

/**
 * Ветки под первым экраном, каждая одним путём без стыков:
 * хвост локона → дуга влево → линия до левого края экрана;
 * линия из-за правого края → дуга вниз → отвес по правому полю «Проектов»;
 * тот же отвес белым через чёрные «Игры» до «Пути»: стык приходится на смену фона, там его не видно.
 * Координаты берутся из вёрстки при загрузке и при каждом изменении размеров.
 */
export function HeroLines() {
    const svg = useRef<SVGSVGElement>(null)
    const left = useRef<SVGPathElement>(null)
    const right = useRef<SVGPathElement>(null)
    const games = useRef<SVGPathElement>(null)
    const geo = useRef({ left: empty, right: empty, games: empty, dropTop: 0 })

    const draw = (viewport: number) => {
        const el = svg.current
        if (!el || !left.current || !right.current || !games.current || geo.current.left.total === 0) return
        const { left: a, right: b, games: c, dropTop } = geo.current
        const hero = el.closest('section')!.getBoundingClientRect()
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches
        // q: низ первого экрана идёт от низа окна к линии чтения (62% окна)
        const q = still ? 1 : clamp01((viewport - hero.bottom) / (viewport * 0.38))
        const tip = still ? Infinity : readingLine(viewport) - (hero.top + dropTop)
        const shownA = a.fixed + a.phase * clamp01(q * 2)
        const shownB = b.phase * clamp01(q * 2 - 1) + (q === 1 ? Math.min(Math.max(tip, 0), b.drop) : 0)
        const shownC = q === 1 ? Math.min(Math.max(tip - b.drop, 0), c.drop) : 0
        left.current.style.strokeDashoffset = String(a.total - shownA)
        right.current.style.strokeDashoffset = String(b.total - shownB)
        games.current.style.strokeDashoffset = String(c.total - shownC)
    }

    useEffect(() => {
        const el = svg.current
        if (!el || !left.current || !right.current || !games.current) return
        const wrap = el.parentElement!
        const hero = el.closest('section')!
        const path = document.getElementById('path')
        const dark = document.getElementById('games')
        const [l, r, w] = [left.current, right.current, games.current]

        const build = () => {
            const box = wrap.getBoundingClientRect()
            const css = getComputedStyle(el)
            const pad = parseFloat(getComputedStyle(wrap).paddingRight)
            const rad = parseFloat(css.getPropertyValue('--r'))
            const axis = box.width - pad
            const y = box.height - 0.75
            // начало левой ветки: хвост локона на телефоне или низ блока с головой на широком экране
            const tail = [...wrap.querySelectorAll('.tail')].find((t) => t.getClientRects().length)
            if (!tail) return
            const top = tail.getBoundingClientRect().top - box.top - 1.5
            const edgeL = -box.left
            const edgeR = document.documentElement.clientWidth - box.left
            const end = path ? path.getBoundingClientRect().top - box.top : y + rad
            const bottom = dark ? dark.getBoundingClientRect().top - box.top : end
            const arc = (Math.PI * rad) / 2

            l.setAttribute('d', `M${axis} ${top}V${y - rad}A${rad} ${rad} 0 0 1 ${axis - rad} ${y}H${edgeL}`)
            r.setAttribute('d', `M${edgeR} ${y}H${axis + rad}A${rad} ${rad} 0 0 0 ${axis} ${y + rad}V${bottom}`)

            w.setAttribute('d', `M${axis} ${bottom}V${end}`)

            const a = { fixed: y - rad - top + arc, phase: axis - rad - edgeL, drop: 0, total: 0 }
            a.total = a.fixed + a.phase
            const b = { fixed: 0, phase: edgeR - axis - rad + arc, drop: Math.max(bottom - y - rad, 0), total: 0 }
            b.total = b.phase + b.drop
            const c = { fixed: 0, phase: 0, drop: Math.max(end - bottom, 0), total: Math.max(end - bottom, 0) }
            for (const [p, g] of [[l, a], [r, b], [w, c]] as const) {
                // длина пути в пикселях: тогда смещение штриха считается прямо в пикселях
                p.setAttribute('pathLength', String(g.total))
                p.style.strokeDasharray = `${g.total} ${g.total + 1}`
            }
            geo.current = { left: a, right: b, games: c, dropTop: y + rad }
            hero.classList.add('lines-ready')
            draw(innerHeight)
        }

        build()
        const observer = new ResizeObserver(build)
        observer.observe(hero)
        if (path) observer.observe(path)
        if (dark) observer.observe(dark)
        const projects = document.getElementById('projects')
        if (projects) observer.observe(projects)
        return () => observer.disconnect()
    }, [])

    useScrollFrame(draw, true)

    return (
        <svg ref={svg} aria-hidden="true" className="hero-lines">
            <path ref={left} />
            <path ref={right} />
            <path ref={games} className="text-white" />
        </svg>
    )
}
