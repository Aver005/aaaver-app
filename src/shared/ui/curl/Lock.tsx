import { useRef } from 'react'
import { clamp01, readingLine, useScrollFrame } from '@/shared/lib/scroll'
import { SPIRAL } from './paths'

/** центр рисунка локона 400×400 */
const C = 200
/** сколько секунд локон раскатывается или сворачивается обратно */
const ROLL_SECONDS = 1.1
const ease = (t: number) => t * t * (3 - 2 * t)

/**
 * Локон на конце нити. Дорисовывается до линии чтения, как остальная нить, а когда страница долистана до конца,
 * раскатывается вправо, как рулетка: катушка катится по нижней грани блока и оставляет за собой прямую линию
 * во всю его ширину. При прокрутке вверх сворачивается обратно. Рисунок развёрнут на 180°: внешний конец у нити.
 */
export function Lock() {
    const svg = useRef<SVGSVGElement>(null)
    const elbow = useRef<SVGPathElement>(null)
    const roller = useRef<SVGGElement>(null)
    const coil = useRef<SVGPathElement>(null)
    const floor = useRef<SVGLineElement>(null)
    // drawn — доля локона, дорисованная прокруткой; rolled — насколько он раскатан; bottom — доля длины до нижней точки
    const s = useRef({ drawn: -1, rolled: 0, goal: 0, raf: 0, last: 0, total: 0, bottom: 0, bx: 0, by: 0 })

    const measure = () => {
        const path = coil.current!
        const st = s.current
        st.total = path.getTotalLength()
        // нижняя точка внешнего витка (в развёрнутом рисунке это наименьший y исходного пути): отсюда пойдёт линия
        let best = Infinity
        for (let i = 0; i <= 400; i++) {
            const at = 0.6 + (0.4 * i) / 400
            const p = path.getPointAtLength(at * st.total)
            if (p.y >= best) continue
            best = p.y
            st.bottom = at
            st.bx = 2 * C - p.x
            st.by = 2 * C - p.y
        }
    }

    const draw = () => {
        const st = s.current
        const el = svg.current
        if (!el || !elbow.current || !roller.current || !coil.current || !floor.current) return
        const u = ease(st.rolled)
        const from = 1 - Math.max(st.drawn, 0)
        // четверть витка от нити до нижней точки стоит на месте
        const a = Math.max(st.bottom, from)
        elbow.current.style.strokeDasharray = `0 ${a} ${1 - a} 3`
        // остальное — катушка: с внешнего конца она убывает на раскатанную длину
        const hi = st.bottom * (1 - u)
        const lo = Math.min(hi, from)
        coil.current.style.strokeDasharray = `0 ${lo} ${hi - lo} 3`

        // линия до правого края блока; ширина берётся из вёрстки
        const box = el.getBoundingClientRect()
        const scale = box.width / (2 * C)
        const wrap = el.closest('.wrap')
        const right = wrap ? wrap.getBoundingClientRect().right - parseFloat(getComputedStyle(wrap).paddingRight) : box.right
        const reach = u * Math.max(0, (right - box.left) / scale - st.bx)
        const line = floor.current
        line.setAttribute('x1', String(st.bx))
        line.setAttribute('y1', String(st.by))
        line.setAttribute('x2', String(st.bx + reach))
        line.setAttribute('y2', String(st.by))

        // катушка катится: её внешний конец всегда внизу и стоит на конце линии
        const end = coil.current.getPointAtLength(hi * st.total)
        const vx = C - end.x
        const vy = C - end.y
        const turn = 90 - (Math.atan2(vy, vx) * 180) / Math.PI
        const r = Math.hypot(vx, vy)
        roller.current.setAttribute(
            'transform',
            `translate(${st.bx + reach - C} ${st.by - C - r}) rotate(${turn} ${C} ${C}) rotate(180 ${C} ${C})`,
        )
    }

    const step = (now: number) => {
        const st = s.current
        st.raf = 0
        const dt = Math.min((now - st.last) / 1000 || 0.016, 0.05)
        st.last = now
        const move = dt / ROLL_SECONDS
        st.rolled = st.goal > st.rolled ? Math.min(st.goal, st.rolled + move) : Math.max(st.goal, st.rolled - move)
        draw()
        if (st.rolled !== st.goal) st.raf = requestAnimationFrame(step)
    }

    useScrollFrame((viewport) => {
        const el = svg.current
        const st = s.current
        if (!el || !coil.current) return
        if (st.total === 0) measure()
        const rect = el.getBoundingClientRect()
        const drawn = clamp01((readingLine(viewport) - rect.top) / rect.height)
        const rest = document.documentElement.scrollHeight - viewport - scrollY
        // раскатывается только в самом низу страницы и только когда локон дорисован
        st.goal = rest <= 4 && drawn === 1 ? 1 : 0
        // раскатанную линию пересчитываем и без смены прокрутки: ширина блока могла измениться
        if (drawn !== st.drawn || st.rolled > 0) {
            st.drawn = drawn
            draw()
        }
        if (st.goal !== st.rolled && !st.raf) {
            st.last = 0
            st.raf = requestAnimationFrame(step)
        }
    }, true)

    const base = `rotate(180 ${C} ${C})`
    return (
        <svg ref={svg} viewBox="0 0 400 400" className="lock">
            <path ref={elbow} pathLength={1} d={SPIRAL} transform={base} />
            <g ref={roller} transform={base}>
                <path ref={coil} pathLength={1} d={SPIRAL} />
            </g>
            <line ref={floor} />
        </svg>
    )
}
