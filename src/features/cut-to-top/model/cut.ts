/** Обёртки линий: по ним срез находит локоны на странице */
const LOCKS = '.thread, .spiral, .hero-lines, .head svg'
/** выше этой линии экран занят капсулой навигации */
const TOP = 84
const FAR = '-99999px'
const NS = 'http://www.w3.org/2000/svg'

type Box = HTMLElement | SVGSVGElement

interface Point {
    x: number
    y: number
    /** точка на дорисованной части линии */
    on: boolean
}

interface Strand {
    el: SVGGeometryElement
    points: Point[]
}

export interface Cut {
    x: number
    y: number
    boxes: Box[]
    strands: Strand[]
}

/** Точки линии в координатах окна; дорисованность считается из её же штриха */
function sample(el: SVGGeometryElement): Point[] {
    const m = el.getScreenCTM()
    const total = el.getTotalLength()
    const css = getComputedStyle(el)
    if (!m || !total || css.visibility === 'hidden') return []

    const dashes = css.strokeDasharray === 'none' ? [] : css.strokeDasharray.split(/[\s,]+/).map(parseFloat)
    const period = dashes.reduce((sum, d) => sum + d, 0)
    const offset = parseFloat(css.strokeDashoffset) || 0
    // штрих задан в долях pathLength, а не в длине пути
    const unit = (el.pathLength.baseVal || total) / total
    const drawn = (at: number) => {
        if (!period) return true
        let t = (((at * unit + offset) % period) + period) % period
        for (let i = 0; i < dashes.length; i++) {
            if (t < dashes[i]) return i % 2 === 0
            t -= dashes[i]
        }
        return false
    }

    const count = Math.min(600, Math.max(2, Math.ceil((total * Math.hypot(m.a, m.b)) / 3)))
    const points: Point[] = []
    for (let i = 0; i <= count; i++) {
        const at = (total * i) / count
        const p = el.getPointAtLength(at)
        points.push({ x: m.a * p.x + m.c * p.y + m.e, y: m.b * p.x + m.d * p.y + m.f, on: drawn(at) })
    }
    return points
}

const lines = (box: Box) => box.querySelectorAll<SVGGeometryElement>('path, line')

/**
 * Локон, который сейчас ведёт читателя: линии одной секции, чей дорисованный конец ниже всех на экране.
 * Точка среза — его верхняя видимая точка.
 */
export function findCut(viewport: number): Cut | null {
    const groups = new Map<Element | null, Cut & { tip: number }>()

    for (const box of document.querySelectorAll<Box>(LOCKS)) {
        if (box.getClientRects().length === 0) continue
        const section = box.closest('section')
        let group = groups.get(section)
        if (!group) {
            group = { x: 0, y: Infinity, tip: -Infinity, boxes: [], strands: [] }
            groups.set(section, group)
        }
        group.boxes.push(box)

        for (const el of lines(box)) {
            const points = sample(el)
            if (points.length === 0) continue
            group.strands.push({ el, points })
            for (const p of points) {
                if (!p.on || p.y < TOP || p.y > viewport || p.x < 0 || p.x > innerWidth) continue
                if (p.y > group.tip) group.tip = p.y
                if (p.y >= group.y) continue
                group.y = p.y
                group.x = p.x
            }
        }
    }

    let lead: (Cut & { tip: number }) | null = null
    for (const group of groups.values()) {
        if (group.tip > (lead?.tip ?? -Infinity)) lead = group
    }
    return lead
}

/**
 * Срезает локон: всё ниже точки среза прячется обрезкой, а его копия падает и гаснет.
 * Возвращает функцию, которая отращивает локон обратно.
 */
export function sever(cut: Cut): () => void {
    const svg = document.createElementNS(NS, 'svg')
    svg.setAttribute('class', 'cut-fall')
    const piece = svg.appendChild(document.createElementNS(NS, 'g'))

    for (const { el, points } of cut.strands) {
        const css = getComputedStyle(el)
        const m = el.getScreenCTM()
        if (!m) continue
        let run: string[] = []
        const flush = () => {
            if (run.length > 1) {
                const line = piece.appendChild(document.createElementNS(NS, 'polyline'))
                line.setAttribute('points', run.join(' '))
                line.setAttribute('stroke', css.stroke)
                line.setAttribute('stroke-width', String(parseFloat(css.strokeWidth) * Math.hypot(m.a, m.b)))
            }
            run = []
        }
        for (const p of points) {
            if (p.on && p.y > cut.y) run.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`)
            else flush()
        }
        flush()
    }

    const clips = cut.boxes.map((box) => {
        // обрезка считается до трансформации: у перевёрнутого локона «Кода» низ экрана — это верх блока
        const flipped = new DOMMatrix(getComputedStyle(box).transform).d < 0
        const inset = box.getBoundingClientRect().bottom - cut.y
        const shape = (v: number) =>
            flipped ? `inset(${v}px ${FAR} ${FAR} ${FAR})` : `inset(${FAR} ${FAR} ${v}px ${FAR})`
        box.style.clipPath = shape(inset)
        return { box, inset, shape }
    })

    // кусок качается на срезе в сторону середины экрана и падает
    const side = cut.x < innerWidth / 2 ? 1 : -1
    piece.style.transformOrigin = `${cut.x}px ${cut.y}px`
    // копия едет вместе со страницей: иначе при подъёме она отрывалась бы от места среза
    svg.style.top = `${scrollY}px`
    document.body.append(svg)
    piece
        .animate(
            [
                { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
                {
                    transform: `translate(${side * 24}px, ${innerHeight * 0.45}px) rotate(${side * -9}deg)`,
                    opacity: 0,
                },
            ],
            { duration: 850, easing: 'cubic-bezier(.5, 0, .9, .5)' },
        )
        .finished.finally(() => svg.remove())

    return () => {
        for (const { box, inset, shape } of clips) {
            box.style.clipPath = ''
            // срез на экране сейчас и сколько дорисованной линии под ним видно
            const line = box.getBoundingClientRect().bottom - inset
            let reach = 0
            for (const el of lines(box)) {
                for (const p of sample(el)) if (p.on) reach = Math.max(reach, p.y - line)
            }
            reach = Math.min(reach, innerHeight - line)
            if (reach <= 0) continue
            box.animate(
                { clipPath: [shape(inset), shape(inset - reach - 4)] },
                { duration: Math.min(700, 250 + reach), easing: 'ease-out' },
            )
        }
    }
}

const INTERRUPTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const

/** Плавный подъём к началу страницы; любое действие читателя его останавливает */
export function glideToTop(): Promise<void> {
    return new Promise((resolve) => {
        const from = scrollY
        const ms = Math.min(1600, Math.max(700, from * 0.35))
        const start = performance.now()
        let raf = 0

        const stop = () => {
            cancelAnimationFrame(raf)
            for (const type of INTERRUPTS) removeEventListener(type, stop)
            resolve()
        }
        const tick = (now: number) => {
            const t = Math.min(1, (now - start) / ms)
            const k = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
            // instant: иначе плавная прокрутка из CSS догоняла бы каждый кадр
            scrollTo({ top: from * (1 - k), behavior: 'instant' })
            if (t < 1) raf = requestAnimationFrame(tick)
            else stop()
        }

        for (const type of INTERRUPTS) addEventListener(type, stop, { passive: true })
        raf = requestAnimationFrame(tick)
    })
}
