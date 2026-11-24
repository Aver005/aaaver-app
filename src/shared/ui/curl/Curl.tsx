import type { Ref } from 'react'
import { cn } from '@/shared/lib/cn'
import { CURL_ICON, SPIRAL } from './paths'

export function CurlIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={cn('size-[1em] flex-none fill-none stroke-current stroke-[1.6]', className)}
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d={CURL_ICON} />
        </svg>
    )
}

/** Путь локона; без скрипта и при reduced motion он нарисован целиком */
export function SpiralPath({ pathRef }: { pathRef?: Ref<SVGPathElement> }) {
    return (
        <svg viewBox="0 0 400 400" aria-hidden="true">
            <path ref={pathRef} pathLength={1} d={SPIRAL} />
        </svg>
    )
}

export function Coil({ className }: { className?: string }) {
    return <i aria-hidden="true" className={cn('coil', className)} />
}
