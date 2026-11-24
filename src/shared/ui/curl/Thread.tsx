import { useRef } from 'react'
import { clamp01, useScrollFrame } from '@/shared/lib/scroll'
import { LOOPS, SPIRAL } from './paths'

interface Segment {
    el: Element
    path: SVGPathElement | null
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
            path: el.querySelector('path'),
            reverse: el.getAttribute('data-seg') === 'reverse',
            last: -1,
        }))

        // у конца страницы линия чтения опускается к низу окна, чтобы нить дорисовалась
        const rest = document.documentElement.scrollHeight - viewport - scrollY
        const line = viewport * (0.62 + 0.4 * clamp01(1 - rest / viewport))

        for (const s of segments.current) {
            // у отрезка высота без учёта scaleY: видимая меняется от нашего же сжатия, и нить дёргалась
            const rect = s.el.getBoundingClientRect()
            const height = s.path ? rect.height : (s.el as HTMLElement).offsetHeight
            const p = clamp01((line - rect.top) / height)
            if (p === s.last) continue
            s.last = p
            if (s.path) s.path.style.strokeDashoffset = String(s.reverse ? p - 1 : 1 - p)
            else (s.el as HTMLElement).style.transform = `scaleY(${p})`
        }
    }, true)

    return (
        <div ref={root} className="thread" aria-hidden="true">
            <i className="rail pre" data-seg="" />
            <svg viewBox="0 0 42 113.1" data-seg="">
                <path pathLength={1} d={LOOPS} />
            </svg>
            <i className="rail" data-seg="" />
            {curled && (
                <svg viewBox="0 0 400 400" data-seg="reverse" className="lock">
                    <path pathLength={1} d={SPIRAL} />
                </svg>
            )}
        </div>
    )
}
