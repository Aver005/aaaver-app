import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import type { GestureStats } from '@/shared/api'
import { cn } from '@/shared/lib/cn'
import { Coil, CurlIcon } from '@/shared/ui'

export type SlideState = 'disabled' | 'arming' | 'ready' | 'sending' | 'success'

interface SlideToSendProps {
    state: SlideState
    label: string
    onComplete: (gesture: GestureStats) => void
    /** инкремент снаружи возвращает ползунок в начало (после ошибки) */
    resetSignal: number
}

const KNOB = 56
const DONE_AT = 0.92

/**
 * Ползунок «проведите, чтобы отправить» — он же человеко-проверка: статистика
 * жеста уходит на сервер вместе с proof-of-work. Пружинка за ручкой становится прямой.
 */
export function SlideToSend({ state, label, onComplete, resetSignal }: SlideToSendProps) {
    const track = useRef<HTMLDivElement>(null)
    const knob = useRef<HTMLSpanElement>(null)
    const pull = useRef<HTMLElement>(null)
    const progress = useRef(0)
    const drag = useRef<{ x: number; from: number; at: number; samples: number; distance: number; lastX: number } | null>(
        null,
    )

    const canDrag = state === 'ready'

    function put(value: number, animated: boolean) {
        const el = track.current
        if (!el || !knob.current || !pull.current) return
        progress.current = Math.min(Math.max(value, 0), 1)
        const x = progress.current * (el.clientWidth - KNOB)
        el.dataset.anim = animated ? 'on' : 'off'
        knob.current.style.transform = `translate3d(${x}px,0,0)`
        pull.current.style.transform = `scaleX(${(x + KNOB / 2) / el.clientWidth})`
    }

    // начальное положение и подстройка под ширину; после ошибки ручка едет назад
    useEffect(() => {
        put(0, resetSignal > 0)
        const onResize = () => put(progress.current, false)
        addEventListener('resize', onResize)
        return () => removeEventListener('resize', onResize)
    }, [resetSignal])

    useEffect(() => {
        if (state === 'success') put(1, true)
    }, [state])

    function release() {
        const gesture = drag.current
        drag.current = null
        if (!gesture) return
        if (progress.current < DONE_AT || !canDrag) return put(0, true)
        put(1, true)
        onComplete({
            durationMs: Math.round(performance.now() - gesture.at),
            samples: gesture.samples,
            distance: Math.round(gesture.distance),
        })
    }

    function onPointerDown(e: PointerEvent<HTMLDivElement>) {
        if (!canDrag || !(e.target as Element).closest('[data-knob]')) return
        drag.current = { x: e.clientX, from: progress.current, at: performance.now(), samples: 0, distance: 0, lastX: e.clientX }
        e.currentTarget.setPointerCapture(e.pointerId)
    }

    function onPointerMove(e: PointerEvent<HTMLDivElement>) {
        const gesture = drag.current
        if (!gesture || !track.current) return
        gesture.samples = Math.min(gesture.samples + 1, 2000)
        gesture.distance += Math.abs(e.clientX - gesture.lastX)
        gesture.lastX = e.clientX
        put(gesture.from + (e.clientX - gesture.x) / (track.current.clientWidth - KNOB), false)
    }

    function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
        if (!canDrag || (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'End')) return
        e.preventDefault()
        drag.current = { x: 0, from: 0, at: performance.now(), samples: 0, distance: 0, lastX: 0 }
        put(1, true)
        release()
    }

    return (
        <div>
            <div
                ref={track}
                role="button"
                tabIndex={canDrag ? 0 : -1}
                aria-disabled={!canDrag}
                aria-label={label}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={release}
                onPointerCancel={release}
                onKeyDown={onKeyDown}
                className={cn(
                    'group relative h-14 touch-pan-y rounded-full select-none',
                    state === 'disabled' && 'opacity-45',
                )}
            >
                <Coil className="absolute top-4 right-0 left-7" />
                <i
                    ref={pull}
                    aria-hidden="true"
                    className="absolute inset-0 origin-left bg-bg ease-[cubic-bezier(.3,0,.2,1)] [transform:scaleX(.08)] after:absolute after:inset-x-0 after:top-[calc(50%-.75px)] after:h-[1.5px] after:bg-fg group-data-[anim=on]:transition-transform group-data-[anim=on]:duration-200"
                />
                <span
                    ref={knob}
                    data-knob=""
                    aria-hidden="true"
                    className={cn(
                        'absolute top-0 left-0 grid size-14 place-items-center rounded-full bg-fg text-2xl text-bg ease-[cubic-bezier(.3,0,.2,1)] group-data-[anim=on]:transition-transform group-data-[anim=on]:duration-200',
                        canDrag ? 'cursor-grab active:cursor-grabbing' : 'cursor-default',
                    )}
                >
                    <CurlIcon />
                </span>
            </div>
            <p className="lab mt-3" aria-live="polite">
                {label}
            </p>
        </div>
    )
}
