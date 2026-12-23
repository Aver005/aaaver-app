import { useEffect, useState } from 'react'
import { AUTO, OFF, THEMES } from '@/entities/decor'
import { fetchDecorMode } from '@/shared/api'
import { cn } from '@/shared/lib/cn'
import { saveDecorMode } from '../api'

/** «12-15» → «15.12» */
const day = (value: string) => value.split('-').reverse().join('.')

const MODES = [
    { id: OFF, label: 'Выключено', note: 'обычный сайт' },
    { id: AUTO, label: 'По датам', note: 'каждая тема в свой сезон' },
    ...THEMES.map(({ id, label, season }) => ({ id, label: label.ru, note: `сезон ${season.map(day).join(' — ')}` })),
]

/** Праздничные украшения портфолио: включаются сразу для всех, без выкатки */
export function DecorSection() {
    const [mode, setMode] = useState<string | null>(null)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        fetchDecorMode().then(setMode, () => setError('Не удалось узнать, какая тема включена.'))
    }, [])

    async function choose(next: string) {
        setBusy(true)
        setError(null)
        const result = await saveDecorMode(next)
        setBusy(false)
        if (result.ok) setMode(next)
        else setError(result.detail)
    }

    return (
        <section className="mx-auto max-w-6xl px-6 pt-10">
            <h1 className="mb-5 font-display text-xl">Украшения</h1>
            <div role="group" aria-label="Праздничная тема" className="flex flex-wrap gap-3">
                {MODES.map(({ id, label, note }) => (
                    <button
                        key={id}
                        type="button"
                        disabled={busy}
                        aria-pressed={id === mode}
                        onClick={() => void choose(id)}
                        className={cn(
                            'cursor-pointer border px-4 py-3 text-left transition-colors disabled:cursor-wait',
                            id === mode ? 'border-ember' : 'hairline hover:border-paper-faint',
                        )}
                    >
                        <span className="block text-sm">{label}</span>
                        <span className="mt-1 block text-xs text-paper-faint">{note}</span>
                    </button>
                ))}
            </div>
            {error && <p className="mt-4 border-l-2 border-ember pl-3 text-sm text-ember">{error}</p>}
            <p className="mt-4 text-xs text-paper-faint">
                Посмотреть, не включая для всех:{' '}
                {THEMES.map(({ id, label }) => (
                    <a key={id} href={`/?decor=${id}`} className="mr-3 underline hover:text-ember">
                        {label.ru}
                    </a>
                ))}
            </p>
        </section>
    )
}
