import { drawnParts } from '@/shared/lib/stroke'

/**
 * Локон глазами гирлянды: из каких линий он сложен и в каком порядке они рисуются.
 * Дорисованность берётся из штриха самой линии, поэтому гирлянда ничего не знает о том, кто и как её рисует.
 */
interface PieceSpec {
    select: string
    /** линия дорисовывается от конца к началу */
    reverse?: boolean
    /** линия меняет форму между кадрами: конец локона на бюсте ходит за головой */
    live?: boolean
}

/** Новая линия на странице — новая строка здесь */
const WIRES: PieceSpec[][] = [
    [
        { select: '#top .head svg path', live: true },
        { select: '#top .spiral svg path' },
        { select: '#top .hero-lines path:first-of-type' },
    ],
    [{ select: '#top .hero-lines path:nth-of-type(2)' }, { select: '#top .hero-lines path:nth-of-type(3)' }],
    [{ select: '#path .thread [data-seg] > *' }],
    [{ select: '#code .tail line' }, { select: '#code .spiral > svg path', reverse: true }],
    [{ select: '#contact .thread [data-seg] > *' }, { select: '#contact .thread .finale path' }],
]

const SAMPLE = 3

export interface WirePoint {
    x: number
    y: number
    /** нормаль к линии */
    nx: number
    ny: number
    /** доля длины внутри своей линии */
    u: number
    /** место вдоль всего провода, px; у живых линий отрицательное, чтобы их длина не сдвигала остальные огни */
    s: number
    piece: Piece
}

export interface Piece {
    el: SVGGeometryElement
    reverse: boolean
    live: boolean
    /** форма, по которой сняты точки живой линии */
    shape: string | null
    /** цвет линии тёмный: на чёрной секции её не видно, и огни там висели бы в воздухе */
    dark: boolean
    /** ножницы срезали всё ниже этой высоты страницы */
    cut: number
}

export interface Wire {
    pieces: Piece[]
    points: WirePoint[]
}

const isDark = (el: Element) => parseInt(getComputedStyle(el).stroke.match(/\d+/)?.[0] ?? '0', 10) < 128
const visible = (el: Element) => (el.closest('svg')?.getClientRects().length ?? 0) > 0

export function findWires(host: HTMLElement): Wire[] {
    return WIRES.map((specs) => ({
        points: [],
        pieces: specs.flatMap(({ select, reverse = false, live = false }) =>
            [...host.querySelectorAll<SVGGeometryElement>(select)]
                .filter(visible)
                .map((el) => ({ el, reverse, live, shape: null, dark: isDark(el), cut: Infinity })),
        ),
    }))
}

function samplePiece(piece: Piece, origin: DOMRect): { points: WirePoint[]; length: number } {
    const m = piece.el.getScreenCTM()
    const total = piece.el.getTotalLength()
    if (!m || !total) return { points: [], length: 0 }
    const length = total * Math.hypot(m.a, m.b)
    const count = Math.max(2, Math.ceil(length / SAMPLE))
    const points = Array.from({ length: count + 1 }, (_, i): WirePoint => {
        const u = piece.reverse ? 1 - i / count : i / count
        const p = piece.el.getPointAtLength(u * total)
        const x = m.a * p.x + m.c * p.y + m.e - origin.left
        const y = m.b * p.x + m.d * p.y + m.f - origin.top
        return { x, y, nx: 0, ny: 0, u, s: (length * i) / count, piece }
    })
    return { points, length }
}

/** Снимает точки провода со страницы; `liveOnly` — только если живая линия и правда изменилась */
export function sampleWire(wire: Wire, host: HTMLElement, liveOnly = false) {
    if (liveOnly && !wire.pieces.some((p) => p.live && p.el.getAttribute('d') !== p.shape)) return
    const origin = host.getBoundingClientRect()
    const parts = wire.pieces.map((piece) => {
        if (liveOnly && !piece.live) return { piece, fresh: false, points: wire.points.filter((p) => p.piece === piece), length: 0 }
        piece.shape = piece.live ? piece.el.getAttribute('d') : null
        return { piece, fresh: true, ...samplePiece(piece, origin) }
    })
    let at = -parts.reduce((sum, part) => sum + (part.piece.live ? part.length : 0), 0)
    for (const { fresh, points, length } of parts) {
        if (!fresh) continue
        for (const p of points) p.s += at
        at += length
    }
    wire.points = parts.flatMap((part) => part.points)
    wire.points.forEach((p, i, all) => {
        const [a, b] = [all[Math.max(0, i - 1)], all[Math.min(all.length - 1, i + 1)]]
        const l = Math.hypot(b.x - a.x, b.y - a.y) || 1
        p.nx = (a.y - b.y) / l
        p.ny = (b.x - a.x) / l
    })
}

/** Какие доли линии нарисованы сейчас; самый конец чуть не достаёт до 1, где штрих уже начался бы заново */
export const drawnNow = ({ el }: Piece) =>
    drawnParts(
        el.style.strokeDasharray || '1 3',
        el.style.strokeDashoffset,
        (el.pathLength.baseVal || el.getTotalLength()) * 0.9999,
    )
