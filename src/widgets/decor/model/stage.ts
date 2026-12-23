import { clamp01 } from '@/shared/lib/scroll'

/** Полоса страницы, над которой рисуют слои. Координаты — от верха и левого края `main` */
export interface Section {
    top: number
    bottom: number
    dark: boolean
    /** левый и правый край текста: дальше них поля пусты */
    left: number
    right: number
}

export interface Scene {
    width: number
    /** высота окна и его верх на странице */
    view: number
    top: number
    /** границы холста: рисовать за ними незачем */
    from: number
    to: number
    sections: Section[]
    /** секунды */
    now: number
    dt: number
    /** посетитель просил меньше движения: слой рисует неподвижную картину */
    still: boolean
}

export interface Layer {
    /** вёрстка изменилась: пересчитать всё, что от неё зависит */
    layout(scene: Scene): void
    draw(g: CanvasRenderingContext2D, scene: Scene): void
    dispose?(): void
}

/** холст выше окна во столько раз: запас, в котором прокрутка не требует его двигать */
const OVERSCAN = 1.5
/** в покое хватает 30 кадров в секунду, при прокрутке — каждый кадр экрана */
const IDLE_FRAME = 31
const SCROLL_TAIL = 250

export const sectionAt = (scene: Scene, y: number) => scene.sections.find((s) => y >= s.top && y < s.bottom)

/**
 * Один холст на все слои праздника. Он закреплён на странице, а не на экране: иначе при прокрутке
 * огни дрожали бы относительно линий. Когда окно подходит к краю холста, тот переставляется.
 */
export function createStage(host: HTMLElement, canvas: HTMLCanvasElement, layers: Layer[], still: boolean) {
    const g = canvas.getContext('2d')
    if (!g) return () => {}

    const scene: Scene = { width: 0, view: 0, top: 0, from: 0, to: 0, sections: [], now: 0, dt: 0, still }
    let ratio = 1
    let raf = 0
    let last = 0
    let scrolled = 0

    const layout = () => {
        const origin = host.getBoundingClientRect()
        scene.width = host.clientWidth
        scene.view = innerHeight
        scene.top = -origin.top
        const height = Math.min(Math.round(innerHeight * OVERSCAN), Math.floor(origin.height))
        ratio = Math.min(devicePixelRatio || 1, 2)
        canvas.width = Math.round(scene.width * ratio)
        canvas.height = Math.round(height * ratio)
        canvas.style.width = `${scene.width}px`
        canvas.style.height = `${height}px`
        scene.from = -1
        scene.to = -1

        scene.sections = [...host.querySelectorAll<HTMLElement>(':scope > section')].map((el) => {
            const box = el.getBoundingClientRect()
            const wrap = el.querySelector('.wrap') ?? el
            const inner = wrap.getBoundingClientRect()
            const css = getComputedStyle(wrap)
            return {
                top: box.top - origin.top,
                bottom: box.bottom - origin.top,
                dark: el.hasAttribute('data-dark'),
                left: inner.left - origin.left + parseFloat(css.paddingLeft),
                right: inner.right - origin.left - parseFloat(css.paddingRight),
            }
        })
        place()
        for (const layer of layers) layer.layout(scene)
    }

    const place = () => {
        const height = canvas.height / ratio
        const full = host.clientHeight
        if (scene.from >= 0 && scene.top >= scene.from && Math.min(scene.top + scene.view, full) <= scene.to) return
        scene.from = clamp01((scene.top - (height - scene.view) / 2) / (full - height || 1)) * (full - height)
        scene.to = scene.from + height
        canvas.style.transform = `translateY(${scene.from}px)`
    }

    const paint = () => {
        scene.top = -host.getBoundingClientRect().top
        place()
        g.setTransform(ratio, 0, 0, ratio, 0, -scene.from * ratio)
        g.clearRect(0, scene.from, scene.width, scene.to - scene.from)
        for (const layer of layers) layer.draw(g, scene)
    }

    const frame = (now: number) => {
        raf = requestAnimationFrame(frame)
        if (now - last < (now - scrolled < SCROLL_TAIL ? 0 : IDLE_FRAME)) return
        scene.dt = Math.min((now - last) / 1000, 0.05)
        scene.now = now / 1000
        last = now
        paint()
    }

    // без движения кадр рисуется только в ответ на прокрутку
    const once = () => {
        raf = 0
        paint()
    }
    const scroll = () => {
        scrolled = performance.now()
        if (still && !raf) raf = requestAnimationFrame(once)
    }

    const observer = new ResizeObserver(() => {
        layout()
        paint()
    })
    observer.observe(host)
    addEventListener('scroll', scroll, { passive: true })
    if (!still) raf = requestAnimationFrame(frame)

    return () => {
        cancelAnimationFrame(raf)
        observer.disconnect()
        removeEventListener('scroll', scroll)
        for (const layer of layers) layer.dispose?.()
    }
}
