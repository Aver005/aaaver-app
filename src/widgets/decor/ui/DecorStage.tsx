import { lazy, Suspense } from 'react'
import { useDecor } from '@/entities/decor'

/** отдельный чанк: без праздника посетитель не качает ни холст, ни тему */
const DecorCanvas = lazy(() => import('./DecorCanvas').then((module) => ({ default: module.DecorCanvas })))

export function DecorStage() {
    const { theme, look } = useDecor()
    if (!theme) return null
    return (
        <Suspense fallback={null}>
            <DecorCanvas theme={theme} look={look} />
        </Suspense>
    )
}
