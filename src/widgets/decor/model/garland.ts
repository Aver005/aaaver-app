import type { Garland, GarlandLook } from '@/entities/decor'
import { cutting, regrown } from '@/features/cut-to-top'
import { BLACK, WHITE, css, type RGB } from '@/shared/lib/color'
import { clamp01, smooth } from '@/shared/lib/scroll'
import { sectionAt, type Layer, type Scene } from './stage'
import { drawnNow, findWires, sampleWire, type Wire, type WirePoint } from './wires'

/** огонь догоняет линию не быстрее и не медленнее, px/с */
const CHASE = { min: 70, max: 620 }
/** скорость набора и потери яркости, 1/с */
const WARM = 3.2
const COOL = 9
/** перелив: рад/с и сдвиг между соседями */
const SHIMMER = { speed: 0.62, phase: 1.15 }
const FALL_SECONDS = 1.3

interface Bulb {
    /** насколько разгорелся, 0…1 */
    on: number
    /** вспышка в момент включения */
    flash: number
}

interface Strand extends Wire {
    front: number
    bulbs: Map<number, Bulb>
}

/** огонь, упавший со срезанного куска */
interface Loose {
    x: number
    y: number
    vx: number
    vy: number
    angle: number
    spin: number
    index: number
    age: number
    dark: boolean
}

/** мягкое пятно света одного цвета; рисовать градиент на каждый огонь дороже, чем картинку */
function glowSprite(color: RGB): HTMLCanvasElement {
    const size = 64
    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = size
    const g = sprite.getContext('2d')!
    const spot = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    spot.addColorStop(0, css(color))
    spot.addColorStop(0.35, css(color, 0.42))
    spot.addColorStop(1, css(color, 0))
    g.fillStyle = spot
    g.fillRect(0, 0, size, size)
    return sprite
}

interface GarlandLayer extends Layer {
    /** сменить вид огней, не гася пройденный путь */
    dress(next: GarlandLook): void
}

/** Гирлянда на локоне: огни загораются вслед за линией, медленно переливаются и падают, если локон срезали */
export function garlandLayer(host: HTMLElement, { colors, looks }: Garland): GarlandLayer {
    let look = looks[0]
    const sprites = { light: colors.light.map(glowSprite), dark: colors.dark.map(glowSprite) }
    const count = colors.light.length
    let strands: Strand[] = []
    let loose: Loose[] = []

    const tint = (index: number) => ((index % count) + count) % count
    const sideOf = (index: number) => (index % 2 ? -1 : 1)
    const positionOf = (index: number) => (index + 0.5) * look.step

    const lamp = (g: CanvasRenderingContext2D, x: number, y: number, angle: number, index: number, size: number, lum: number, alpha: number, dark: boolean) => {
        const { glow } = look
        const tone = dark ? 'dark' : 'light'
        g.save()
        g.translate(x, y)
        g.rotate(angle)
        g.scale(size, size)
        g.globalAlpha = Math.min(1, glow.alpha[tone] * lum * alpha)
        g.drawImage(sprites[tone][tint(index)], glow.lift - glow.radius, -glow.radius, glow.radius * 2, glow.radius * 2)
        g.globalAlpha = 1
        look.bulb(g, { color: colors[tone][tint(index)], lum: Math.min(1, lum), alpha, dark })
        g.restore()
    }

    const drawSway = (g: CanvasRenderingContext2D, scene: Scene, strand: Strand, shown: (p: WirePoint) => boolean) => {
        const { step, sway = 0 } = look
        let dark: boolean | null = null
        const flush = () => {
            if (dark !== null) g.stroke()
            dark = null
        }
        g.lineWidth = 1
        for (const p of strand.points) {
            if (p.y < scene.from || p.y > scene.to || p.s > strand.front || !shown(p)) {
                flush()
                continue
            }
            const tone = sectionAt(scene, p.y)?.dark ?? false
            // у бегущего конца провод прижат к локону
            const off = sway * Math.sin((p.s / step) * Math.PI) * clamp01((strand.front - p.s) / 60)
            const [x, y] = [p.x + p.nx * off, p.y + p.ny * off]
            if (tone !== dark) {
                flush()
                dark = tone
                g.strokeStyle = css(tone ? WHITE : BLACK, 0.5)
                g.beginPath()
                g.moveTo(x, y)
            } else g.lineTo(x, y)
        }
        flush()
    }

    const drawStrand = (g: CanvasRenderingContext2D, scene: Scene, strand: Strand) => {
        const { points, bulbs } = strand
        const { step, sway = 0, glow } = look
        if (points.length === 0) return
        const parts = new Map(strand.pieces.map((piece) => [piece, drawnNow(piece)]))
        const shown = (p: WirePoint) =>
            p.y <= p.piece.cut && p.piece.dark !== (sectionAt(scene, p.y)?.dark ?? false) && (parts.get(p.piece)?.(p.u) ?? false)

        let tip = points.length - 1
        while (tip > 0 && !shown(points[tip])) tip--
        const end = points[tip].s
        // огни за краем окна никто не ждёт: бегущий конец сразу переходит к видимой части
        const inView = (p: WirePoint) => p.y > scene.top - 40 && p.y < scene.top + scene.view + 40
        if (strand.front < end) strand.front = points.find((p) => p.s >= strand.front && (inView(p) || p.s >= end))?.s ?? end
        const gap = end - strand.front
        const speed = Math.max(CHASE.min, Math.min(CHASE.max, gap * 1.1))
        strand.front = scene.still || gap < 0 ? end : strand.front + Math.min(gap, speed * scene.dt)

        if (sway) drawSway(g, scene, strand, shown)

        let at = 0
        const last = points[points.length - 1].s
        for (let i = Math.ceil(points[0].s / step - 0.5); positionOf(i) < last; i++) {
            const s = positionOf(i)
            while (at < points.length - 1 && points[at].s < s) at++
            const p = points[at]
            const goal = s <= strand.front && shown(p) ? 1 : 0
            let bulb = bulbs.get(i)
            if (!bulb) bulbs.set(i, (bulb = { on: 0, flash: 0 }))
            if (goal && bulb.on < 0.02) bulb.flash = 1
            bulb.on = scene.still ? goal : bulb.on + (goal - bulb.on) * (1 - Math.exp(-scene.dt * (goal ? WARM : COOL)))
            bulb.flash = scene.still ? 0 : bulb.flash * Math.exp(-scene.dt * 1.5)
            if (bulb.on < 0.02 || p.y < scene.from - glow.radius || p.y > scene.to + glow.radius) continue

            const beat = scene.still ? 0.8 : 0.5 + 0.5 * Math.sin(scene.now * SHIMMER.speed - i * SHIMMER.phase + (i % 3) * 0.7)
            const side = sideOf(i)
            lamp(
                g,
                p.x + p.nx * side * sway,
                p.y + p.ny * side * sway,
                Math.atan2(p.ny * side, p.nx * side),
                i,
                bulb.on,
                0.35 + 0.65 * smooth(beat) + bulb.flash * 0.7,
                bulb.on,
                sectionAt(scene, p.y)?.dark ?? false,
            )
        }
    }

    const drawLoose = (g: CanvasRenderingContext2D, { dt }: Scene) => {
        for (const b of loose) {
            b.age += dt
            b.vy += 900 * dt
            b.x += b.vx * dt
            b.y += b.vy * dt
            b.angle += b.spin * dt
            const left = clamp01(1 - b.age / FALL_SECONDS)
            lamp(g, b.x, b.y, b.angle, b.index, 1, left, left, b.dark)
        }
        loose = loose.filter((b) => b.age < FALL_SECONDS)
    }

    let scene: Scene | null = null
    const off = [
        cutting.on(({ y, boxes }) => {
            const { sway = 0 } = look
            const cut = y - host.getBoundingClientRect().top
            for (const strand of strands) {
                for (const piece of strand.pieces) if (boxes.some((box) => box.contains(piece.el))) piece.cut = cut
                for (const [i, bulb] of strand.bulbs) {
                    const p = strand.points.find((q) => q.s >= positionOf(i))
                    if (!p || p.y <= p.piece.cut || bulb.on < 0.1) continue
                    bulb.on = 0
                    if (!scene || p.y > scene.to || p.y < scene.from) continue
                    const side = sideOf(i)
                    loose.push({
                        x: p.x + p.nx * side * sway,
                        y: p.y + p.ny * side * sway,
                        vx: (Math.random() - 0.5) * 160,
                        vy: -Math.random() * 120,
                        angle: Math.atan2(p.ny * side, p.nx * side),
                        spin: (Math.random() - 0.5) * 9,
                        index: i,
                        age: 0,
                        dark: sectionAt(scene, p.y)?.dark ?? false,
                    })
                }
            }
        }),
        regrown.on(() => {
            for (const strand of strands) for (const piece of strand.pieces) piece.cut = Infinity
        }),
    ]

    return {
        dress(next) {
            look = next
            for (const strand of strands) strand.bulbs.clear()
        },
        layout(next) {
            scene = next
            strands = findWires(host).map((wire, i) => {
                sampleWire(wire, host)
                const old = strands[i]
                // срез переживает пересчёт вёрстки
                wire.pieces.forEach((piece) => {
                    piece.cut = old?.pieces.find((p) => p.el === piece.el)?.cut ?? Infinity
                })
                return { ...wire, front: old?.front ?? wire.points[0]?.s ?? 0, bulbs: old?.bulbs ?? new Map() }
            })
        },
        draw(g, next) {
            for (const strand of strands) {
                if (next.top < next.view) sampleWire(strand, host, true)
                drawStrand(g, next, strand)
            }
            drawLoose(g, next)
        },
        dispose: () => off.forEach((stop) => stop()),
    }
}
