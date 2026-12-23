import { useEffect, useRef } from 'react'
import type { DecorTheme, GarlandLook } from '@/entities/decor'
import { prefersStill } from '@/shared/lib/media'
import { fallLayer } from '../model/fall'
import { garlandLayer } from '../model/garland'
import { createStage } from '../model/stage'

/** Холст праздника поверх `main`: под ним лежат все секции, над ним — капсула и ножницы */
export function DecorCanvas({ theme, look }: { theme: DecorTheme; look: GarlandLook | null }) {
    const canvas = useRef<HTMLCanvasElement>(null)
    const lights = useRef<ReturnType<typeof garlandLayer> | null>(null)

    useEffect(() => {
        const host = canvas.current?.closest('main')
        if (!canvas.current || !host) return
        const { fall, garland } = theme
        lights.current = garland ? garlandLayer(host, garland) : null
        const layers = [fall && fallLayer(host, fall), lights.current].filter((layer) => !!layer)
        return createStage(host, canvas.current, layers, prefersStill())
    }, [theme])

    // отдельно от сцены: смена вида огней не должна начинать снегопад заново
    useEffect(() => {
        if (look) lights.current?.dress(look)
    }, [theme, look])

    return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-10" />
}
