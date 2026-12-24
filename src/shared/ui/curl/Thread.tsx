import { useRef, type ReactNode } from 'react'
import { clamp01, readingLine, useScrollFrame } from '@/shared/lib/scroll'
import { LOOPS } from './paths'

interface Segment {
    el: Element
    path: SVGGeometryElement
    last: number
}

/**
 * Нить по левому краю `.threaded`-секции: отрезок, две петли, отрезок и,
 * если задан `end`, то, чем нить кончается. Каждый отрезок дорисовывается до линии чтения.
 * От читалок спрятаны линии, а не вся нить: `end` может быть ссылкой.
 */
export function Thread({ end }: { end?: ReactNode }) {
    const root = useRef<HTMLDivElement>(null)
    const segments = useRef<Segment[] | null>(null)

    useScrollFrame((viewport) => {
        if (!root.current) return
        segments.current ??= [...root.current.querySelectorAll('[data-seg]')].map((el) => ({
            el,
            path: el.querySelector<SVGGeometryElement>('path, line')!,
            last: -1,
        }))

        const line = readingLine(viewport)

        for (const s of segments.current) {
            const rect = s.el.getBoundingClientRect()
            const p = clamp01((line - rect.top) / rect.height)
            if (p === s.last) continue
            s.last = p
            s.path.style.strokeDashoffset = String(1 - p)
        }
    }, true)

    return (
        <div ref={root} className="thread">
            <Rail pre />
            <svg viewBox="0 0 42 113.1" data-seg="" aria-hidden="true">
                <path pathLength={1} d={LOOPS} />
            </svg>
            <Rail />
            {end}
        </div>
    )
}

/** Прямой отрезок тоже векторный: x = 1/42 ширины нити, ровно там, где петли входят и выходят */
function Rail({ pre = false }: { pre?: boolean }) {
    return (
        <svg className={pre ? 'rail pre' : 'rail'} data-seg="" aria-hidden="true">
            <line pathLength={1} x1="2.381%" x2="2.381%" y1="0" y2="100%" />
        </svg>
    )
}
