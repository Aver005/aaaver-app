import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { fetchDecorMode } from '@/shared/api'
import { pickTheme } from './registry'
import type { DecorTheme, GarlandLook } from './types'

interface DecorValue {
    /** false — ещё неизвестно, есть ли праздник: бюст ждёт, чтобы не строиться дважды */
    ready: boolean
    /** что показывать; null и без праздника, и когда посетитель убрал украшения */
    theme: DecorTheme | null
    /** тема, включённая на сайте, даже если посетитель её скрыл */
    offered: DecorTheme | null
    hidden: boolean
    setHidden: (hidden: boolean) => void
    look: GarlandLook | null
    /** выбрать вид гирлянды; скрытые украшения при этом возвращаются */
    chooseLook: (id: string) => void
}

const NONE: DecorValue = {
    ready: true,
    theme: null,
    offered: null,
    hidden: false,
    setHidden: () => {},
    look: null,
    chooseLook: () => {},
}
const DecorContext = createContext<DecorValue>(NONE)

/** дольше этого первый экран тему не ждёт: она наденется, когда приедет */
const PATIENCE = 800
const LOOK_KEY = 'decor:garland'
/** посетитель отказался от украшений; действует и на следующие праздники */
const HIDDEN_KEY = 'decor:hidden'

// хранилище бывает закрыто настройками браузера: тогда выбор живёт до закрытия вкладки
function saved(key: string): string | null {
    try {
        return localStorage.getItem(key)
    } catch {
        return null
    }
}

function save(key: string, value: string | null) {
    try {
        if (value === null) localStorage.removeItem(key)
        else localStorage.setItem(key, value)
    } catch {
        return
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
    const [hidden, setHiddenState] = useState(false)

    useEffect(() => {
        if (!enabled) return
        let cancelled = false
        const settle = (theme: DecorTheme | null) => {
            clearTimeout(timer)
            if (cancelled) return
            setLookId(saved(LOOK_KEY))
            setHiddenState(saved(HIDDEN_KEY) !== null)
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
        const { ready, theme } = state
        const looks = theme?.garland?.looks
        const setHidden = (next: boolean) => {
            setHiddenState(next)
            save(HIDDEN_KEY, next ? '1' : null)
        }
        return {
            ready,
            theme: hidden ? null : theme,
            offered: theme,
            hidden,
            setHidden,
            look: looks?.find((look) => look.id === lookId) ?? looks?.[0] ?? null,
            chooseLook: (id) => {
                setLookId(id)
                save(LOOK_KEY, id)
                setHidden(false)
            },
        }
    }, [enabled, state, lookId, hidden])

    return <DecorContext.Provider value={value}>{children}</DecorContext.Provider>
}

export const useDecor = () => useContext(DecorContext)
