import { useRef } from 'react'
import { clamp01, readingLine, useScrollFrame } from '@/shared/lib/scroll'
import { LOOPS, SPIRAL } from './paths'

interface Segment {
    el: Element
    path: SVGGeometryElement
    reverse: boolean
    last: number
}

/**
 * Нить по левому краю `.threaded`-секции: отрезок, две петли, отрезок и,
 * если `curled`, локон на конце. Каждый отрезок дорисовывается до линии чтения.
 */
export function Thread({ curled = false }: { curled?: boolean }) {
    const root = useRef<HTMLDivElement>(null)
    const segments = useRef<Segment[] | null>(null)

    useScrollFrame((viewport) => {
        if (!root.current) return
        segments.current ??= [...root.current.querySelectorAll('[data-seg]')].map((el) => ({
            el,
            path: el.querySelector<SVGGeometryElement>('path, line')!,
            reverse: el.getAttribute('data-seg') === 'reverse',
            last: -1,
        }))

        const line = readingLine(viewport)

        for (const s of segments.current) {
            const rect = s.el.getBoundingClientRect()
            const p = clamp01((line - rect.top) / rect.height)
            if (p === s.last) continue
            s.last = p
            s.path.style.strokeDashoffset = String(s.reverse ? p - 1 : 1 - p)
        }
    }, true)

    return (
        <div ref={root} className="thread" aria-hidden="true">
            <Rail pre />
            <svg viewBox="0 0 42 113.1" data-seg="">
                <path pathLength={1} d={LOOPS} />
            </svg>
            <Rail />
            {curled && (
                <svg viewBox="0 0 400 400" data-seg="reverse" className="lock">
                    <path pathLength={1} d={SPIRAL} />
                </svg>
            )}
        </div>
    )
}

/** Прямой отрезок тоже векторный: x = 1/42 ширины нити, ровно там, где петли входят и выходят */
function Rail({ pre = false }: { pre?: boolean }) {
    return (
        <svg className={pre ? 'rail pre' : 'rail'} data-seg="">
            <line pathLength={1} x1="2.381%" x2="2.381%" y1="0" y2="100%" />
        </svg>
    )
}
