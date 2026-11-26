import { useEffect, useEffectEvent } from 'react'

type Frame = (viewport: number) => void

/**
 * Один слушатель прокрутки на всю страницу и один кадр на событие.
 * Нет прокрутки — нет кадров: постоянного цикла requestAnimationFrame здесь нет.
 */
const frames = new Set<Frame>()
let queued = false

function run() {
    queued = false
    const viewport = innerHeight
    for (const frame of frames) frame(viewport)
}

function request() {
    if (queued) return
    queued = true
    requestAnimationFrame(run)
}

function subscribe(frame: Frame): () => void {
    if (frames.size === 0) {
        addEventListener('scroll', request, { passive: true })
        addEventListener('resize', request)
    }
    frames.add(frame)
    request()
    return () => {
        frames.delete(frame)
        if (frames.size > 0) return
        removeEventListener('scroll', request)
        removeEventListener('resize', request)
    }
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

/** Линия чтения, до которой дорисовываются линии; у конца страницы опускается к низу окна */
export function readingLine(viewport: number) {
    const rest = document.documentElement.scrollHeight - viewport - scrollY
    return viewport * (0.62 + 0.4 * clamp01(1 - rest / viewport))
}

/** Кадр по прокрутке. `decorative` — движение формы: при reduced motion не подписывается */
export function useScrollFrame(frame: Frame, decorative = false) {
    const onFrame = useEffectEvent(frame)

    useEffect(() => {
        if (decorative && matchMedia('(prefers-reduced-motion: reduce)').matches) return
        return subscribe((viewport) => onFrame(viewport))
    }, [decorative])
}
