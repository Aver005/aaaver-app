import { useSyncExternalStore } from 'react'

export const DESKTOP = '(min-width: 900px)'
const REDUCED = '(prefers-reduced-motion: reduce)'

/** Подходит ли медиазапрос; в пререндере всегда false */
export function useMedia(query: string): boolean {
    return useSyncExternalStore(
        (notify) => {
            const list = matchMedia(query)
            list.addEventListener('change', notify)
            return () => list.removeEventListener('change', notify)
        },
        () => matchMedia(query).matches,
        () => false,
    )
}

export const prefersStill = () => matchMedia(REDUCED).matches
