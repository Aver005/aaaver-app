import { shed, type Fall } from '@/entities/decor'
import { css, mix, type RGB } from '@/shared/lib/color'
import { mulberry } from '@/shared/lib/mesh'
import { clamp01, smooth } from '@/shared/lib/scroll'
import type { Layer, Scene, Section } from './stage'

/** уже этого поле пустым не считается: частицы идут по всей ширине, редкие и полупрозрачные */
const NARROW = 44
const CLEAR = 12
/** сколько секунд кучка растёт и сколько растворяется */
const GROW = 22
const MELT = 14
/** линия между первым экраном и «Проектами» толще границы, кучки лежат на ней */
const LINE = 1.5
/** ширина грани кучки */
const FACET = 13

interface Zone {
    from: number
    to: number
    section: Section
    /** поверх контента, а не на пустом поле */
    veil: boolean
}

interface Pile {
    zone: Zone
    x: number
    width: number
    height: number
    age: number
    life: number
    /** неровности граней */
    rough: number[]
}

interface Particle {
    zone: Zone
    x: number
    y: number
    size: number
    /** 0 — далёкая, 1 — близкая */
    near: number
    speed: number
    phase: number
    angle: number
    spin: number
    born: number
    /** сколько ещё лежит; 0 — летит */
    rest: number
    /** скорость, с которой её стряхнули */
    kick: { x: number; y: number } | null
}

const lerp = ([a, b]: readonly [number, number], t: number) => a + (b - a) * t

/** Частицы падают по пустым полям вокруг контента и оседают кучками на нижней границе своей секции */
export function fallLayer(host: HTMLElement, fall: Fall): Layer {
    const rand = mulberry(7)
    const { heap } = fall
    let zones: Zone[] = []
    let piles: Pile[] = []
    let particles: Particle[] = []
    let fresh: Particle[] = []

    const floorOf = (section: Section, scene: Scene) => section.bottom - (section === scene.sections[0] ? LINE : 0)

    const makePile = (zone: Zone, at: number, ripeness: number): Pile => {
        const span = zone.to - zone.from
        const width = zone.veil ? 54 + rand() * 40 : Math.min(span * 0.95, 80 + rand() * 90)
        const middle = zone.from + span * at + (rand() - 0.5) * span * 0.3
        // на узком экране кучки жмутся к краям и не лезут под текст
        const x = zone.veil
            ? at < 0.5
                ? zone.from + width * 0.4
                : zone.to - width * 0.4
            : Math.max(zone.from + width * 0.42, Math.min(zone.to - width * 0.42, middle))
        const life = lerp(heap!.life, rand())
        return {
            zone,
            x,
            width,
            height: lerp(heap!.height, rand()) * (zone.veil ? 0.7 : 1),
            age: ripeness * life * 0.75,
            life,
            rough: Array.from({ length: 24 }, rand),
        }
    }

    const heightOf = (pile: Pile) =>
        pile.height * smooth(clamp01(pile.age / GROW)) * (1 - smooth(clamp01((pile.age - pile.life + MELT) / MELT)))
    const bump = (t: number) => Math.max(0, Math.cos((t * Math.PI) / 2)) ** 1.3

    const surface = (zone: Zone, x: number) =>
        piles.reduce((top, pile) => {
            const t = Math.abs(x - pile.x) / (pile.width / 2)
            return pile.zone.section === zone.section && t < 1 ? Math.max(top, heightOf(pile) * bump(t)) : top
        }, 0)

    /** новая частица — в случайном месте видимой части полей, чем больше поле, тем чаще */
    const spawn = (scene: Scene): Particle => {
        const [top, bottom] = [scene.top - 20, scene.top + scene.view]
        const seen = zones.map((zone) => {
            const [from, to] = [Math.max(top, zone.section.top), Math.min(bottom, zone.section.bottom)]
            return { zone, from, to, area: Math.max(0, to - from - 40) * (zone.to - zone.from) }
        })
        let pick = rand() * seen.reduce((sum, s) => sum + s.area, 0)
        const { zone, from, to } = seen.find((s) => (pick -= s.area) <= 0 && s.area > 0) ?? seen[0]
        const near = rand()
        return {
            zone,
            x: zone.from + 4 + rand() * Math.max(0, zone.to - zone.from - 8),
            y: from + rand() ** 1.4 * Math.max(0, to - from) * 0.92,
            size: lerp(fall.size, near * near),
            near: near * near,
            speed: lerp(fall.speed, near),
            phase: rand() * Math.PI * 2,
            angle: rand() * Math.PI * 2,
            spin: (rand() - 0.5) * 2 * fall.spin,
            born: scene.now,
            rest: 0,
            kick: null,
        }
    }

    const drawPile = (g: CanvasRenderingContext2D, scene: Scene, pile: Pile) => {
        const height = heightOf(pile)
        const floor = floorOf(pile.zone.section, scene)
        if (height < 0.6 || floor < scene.from || floor - height > scene.to) return
        const [shade, light] = heap!.colors[pile.zone.section.dark ? 'dark' : 'light']
        const count = Math.max(6, Math.round(pile.width / FACET))
        const rough = (i: number) => pile.rough[i % pile.rough.length]
        const ridge = Array.from({ length: count + 1 }, (_, i) => {
            const t = (i / count) * 2 - 1
            const edge = i === 0 || i === count
            const x = pile.x + (t * pile.width) / 2 + (edge ? 0 : (rough(i) - 0.5) * 7)
            return { x, y: edge ? floor : floor - height * bump(t) * (0.82 + 0.3 * rough(i * 7)) }
        })
        const alpha = 1 - 0.7 * smooth(clamp01((pile.age - pile.life + MELT) / MELT))
        const facet = (tone: RGB, points: [number, number][]) => {
            g.fillStyle = css(tone, alpha)
            g.beginPath()
            points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
            g.fill()
        }
        const base = floor + 0.5
        for (let i = 0; i < count; i++) {
            const [a, b] = [ridge[i], ridge[i + 1]]
            // свет слева, как на бюсте: левые склоны светлее
            const lit = clamp01(0.5 + ((a.y - b.y) / (b.x - a.x || 1)) * 0.9 + (rough(i + 3) - 0.5) * 0.35)
            facet(mix(shade, light, lit), [[a.x, a.y], [b.x, b.y], [b.x, base], [a.x, base]])
            const crease = (a.y + b.y) / 2 + (floor - Math.max(a.y, b.y)) * 0.35
            facet(mix(shade, light, Math.max(0, lit - 0.25)), [[a.x, base], [(a.x + b.x) / 2 + (rough(i) - 0.5) * 6, crease], [b.x, base]])
        }
    }

    const move = (p: Particle, scene: Scene) => {
        const { dt } = scene
        if (p.rest > 0) {
            p.rest = Math.max(0, p.rest - dt)
            return p.rest > 0
        }
        if (p.kick) {
            p.kick.y += 240 * dt
            p.x += p.kick.x * dt
            p.y += p.kick.y * dt
        } else {
            p.y += p.speed * dt
            p.x = Math.max(p.zone.from + 3, Math.min(p.zone.to - 3, p.x + Math.sin(scene.now * 0.55 + p.phase) * fall.sway * dt))
        }
        p.angle += p.spin * dt
        const floor = floorOf(p.zone.section, scene) - surface(p.zone, p.x) - 1
        if (p.y > floor) {
            p.y = floor
            p.rest = 5 + rand() * 4
        }
        return p.y < scene.top + scene.view + 60 && p.y > scene.top - 80
    }

    const drawParticle = (g: CanvasRenderingContext2D, scene: Scene, p: Particle) => {
        const { section, veil } = p.zone
        const tone = mix(...fall.colors[section.dark ? 'dark' : 'light'], p.near)
        const born = scene.still || p.kick ? 1 : clamp01((scene.now - p.born) / 1.6)
        const alpha = born * (p.rest > 0 ? clamp01(p.rest / 4) : 1) * (veil ? 0.55 : 1)
        g.save()
        g.translate(p.x, p.y)
        g.rotate(p.angle)
        g.fillStyle = g.strokeStyle = css(tone, alpha)
        fall.particle(g, p.size, p.near)
        g.restore()
    }

    let current: Scene | null = null
    const off = shed.on(({ x, y, spread, amount }) => {
        if (!current) return
        const origin = host.getBoundingClientRect()
        const zone: Zone = { from: 0, to: current.width, section: current.sections[0], veil: false }
        for (let i = 0; i < Math.round(amount * 34); i++) {
            const side = Math.random() * 2 - 1
            fresh.push({
                ...spawn(current),
                zone,
                x: x - origin.left + side * spread,
                y: y - origin.top + Math.random() * spread * 0.4,
                kick: { x: side * 70 + (Math.random() - 0.5) * 40, y: -30 - Math.random() * 60 },
                spin: (Math.random() - 0.5) * 5,
            })
        }
    })

    return {
        layout(scene) {
            current = scene
            const next = scene.sections.flatMap((section): Zone[] =>
                section.left < NARROW
                    ? [{ from: 4, to: scene.width - 4, section, veil: true }]
                    : [
                          { from: 4, to: section.left - CLEAR, section, veil: false },
                          { from: section.right + CLEAR, to: scene.width - 4, section, veil: false },
                      ],
            )
            // сменилась только высота секций: снег остаётся, где был, кучки едут вместе с границами
            if (next.length === zones.length && next.every((z, i) => z.from === zones[i].from && z.to === zones[i].to)) {
                zones.forEach((zone, i) => (zone.section = next[i].section))
                return
            }
            zones = next
            if (heap) {
                piles = zones.flatMap((zone) => {
                    const count = zone.veil ? 2 : Math.max(1, Math.round((zone.to - zone.from) / 170))
                    return Array.from({ length: count }, (_, i) => makePile(zone, (i + 0.5) / count, rand()))
                })
            }
            // при reduced motion снежинки не висят в воздухе: остаются только кучки
            const field = zones.reduce((sum, zone) => sum + zone.to - zone.from, 0) / (scene.sections.length || 1)
            const count = scene.still ? 0 : Math.round(((field * scene.view) / fall.area) * (zones[0]?.veil ? 0.45 : 1))
            particles = Array.from({ length: Math.min(110, count) }, () => ({ ...spawn(scene), born: -Infinity }))
            fresh = []
        },
        draw(g, scene) {
            piles.forEach((pile, i) => {
                if (!scene.still) pile.age += scene.dt
                if (pile.age > pile.life) piles[i] = makePile(pile.zone, rand(), 0)
                else drawPile(g, scene, pile)
            })
            particles.forEach((p, i) => {
                if (!move(p, scene)) particles[i] = spawn(scene)
                drawParticle(g, scene, particles[i])
            })
            fresh = fresh.filter((p) => move(p, scene))
            for (const p of fresh) drawParticle(g, scene, p)
        },
        dispose: off,
    }
}
