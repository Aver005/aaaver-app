import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { fetchDecorMode } from '@/shared/api'
import { pickTheme } from './registry'
import type { DecorTheme, GarlandLook } from './types'

interface DecorValue {
    /** false — ещё неизвестно, есть ли праздник: бюст ждёт, чтобы не строиться дважды */
    ready: boolean
    theme: DecorTheme | null
    look: GarlandLook | null
    chooseLook: (id: string) => void
}

const NONE: DecorValue = { ready: true, theme: null, look: null, chooseLook: () => {} }
const DecorContext = createContext<DecorValue>(NONE)

/** дольше этого первый экран тему не ждёт: она наденется, когда приедет */
const PATIENCE = 800
const LOOK_KEY = 'decor:garland'

function savedLook(): string | null {
    try {
        return localStorage.getItem(LOOK_KEY)
    } catch {
        return null // хранилище закрыто настройками браузера
    }
}

/** `?decor=winter` или `?decor=off` в адресе показывает тему только в этой вкладке */
async function loadTheme(): Promise<DecorTheme | null> {
    const mode = new URLSearchParams(location.search).get('decor') ?? (await fetchDecorMode())
    return (await pickTheme(mode, new Date())?.load()) ?? null
}

/** Узнаёт включённую тему после первого рендера, поэтому пререндер всегда без украшений */
export function DecorProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
    const [state, setState] = useState<{ ready: boolean; theme: DecorTheme | null }>({ ready: false, theme: null })
    const [lookId, setLookId] = useState<string | null>(null)

    useEffect(() => {
        if (!enabled) return
        let cancelled = false
        const settle = (theme: DecorTheme | null) => {
            clearTimeout(timer)
            if (cancelled) return
            setLookId(savedLook())
            setState({ ready: true, theme })
        }
        const timer = setTimeout(settle, PATIENCE, null)
        // нет ответа или базы — сайт остаётся обычным
        loadTheme().then(settle, () => settle(null))
        return () => {
            cancelled = true
            clearTimeout(timer)
        }
    }, [enabled])

    const value = useMemo<DecorValue>(() => {
        if (!enabled) return NONE
        const looks = state.theme?.garland?.looks
        return {
            ...state,
            look: looks?.find((look) => look.id === lookId) ?? looks?.[0] ?? null,
            chooseLook: (id) => {
                setLookId(id)
                try {
                    localStorage.setItem(LOOK_KEY, id)
                } catch {
                    // выбор проживёт до закрытия вкладки
                }
            },
        }
    }, [enabled, state, lookId])

    return <DecorContext.Provider value={value}>{children}</DecorContext.Provider>
}

export const useDecor = () => useContext(DecorContext)
