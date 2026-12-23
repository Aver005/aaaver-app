import { GOLDEN, cross, dot, hull3, norm, type V3 } from '@/shared/lib/mesh'
import type { HeadwearKit } from '../model/types'

/**
 * Выкройки для уборов. Все размеры — в координатах посадки: h вверх от края убора, радиус 1 — обхват головы.
 * Как убор сидит на бюсте (высота, наклон на затылок и набок), знает только эта посадка.
 */
const SEAT: V3 = [0, 0.56, -0.07]
const GIRTH = { x: 0.97, z: 1.05 }
const BACK = -0.3
const ASIDE = 0.1
const [cb, sb, ca, sa] = [Math.cos(BACK), Math.sin(BACK), Math.cos(ASIDE), Math.sin(ASIDE)]
const TAU = Math.PI * 2

/** из координат посадки на голову */
export function seat([x, h, z]: V3): V3 {
    const [px, pz] = [x * GIRTH.x, z * GIRTH.z]
    const y = h * cb - pz * sb
    return [SEAT[0] + px * ca - y * sa, SEAT[1] + px * sa + y * ca, SEAT[2] + h * sb + pz * cb]
}

function unseat(p: V3): V3 {
    const [x, y, z] = [p[0] - SEAT[0], p[1] - SEAT[1], p[2] - SEAT[2]]
    const up = -x * sa + y * ca
    return [(x * ca + y * sa) / GIRTH.x, up * cb + z * sb, (-up * sb + z * cb) / GIRTH.z]
}

/** Приминает волосы: внутри убора до `room` обхвата и высоты `top`, ниже края они плавно выходят наружу */
export function press(p: V3, room: number, top: number): V3 {
    const [x, h, z] = unseat(p)
    const r = Math.hypot(x, z)
    const inside = h > -0.02
    if (!inside && h < -0.45) return p
    const limit = inside ? room : 0.9 - h * 1.5
    const k = r > limit ? limit / r : 1
    return inside || k < 1 ? seat([x * k, inside ? Math.min(h, top) : h, z * k]) : p
}

/** Обтягивает кольца вершин гранями; `from(n, j)` — точка внутри тела рядом с гранью */
function skin(kit: HeadwearKit, rings: number[][], tint: number, born: (t: number) => number, from: (n: number, j: number) => V3) {
    for (let n = 1; n < rings.length; n++) {
        const [a, b] = [rings[n - 1], rings[n]]
        for (let j = 0; j < a.length; j++) {
            const k = (j + 1) % a.length
            kit.tri(a[j], a[k], b[j], tint, born(n / rings.length), from(n, j))
            kit.tri(a[k], b[k], b[j], tint, born(n / rings.length), from(n, j))
        }
    }
}

/** Колпак: круглое сечение едет по кривой; `lag(t)` — насколько точка кривой отстаёт от головы */
export function cone(kit: HeadwearKit, line: V3[], radius: (t: number) => number, lag: (t: number) => number, sides: number, tint: number) {
    let side: V3 = [1, 0, 0]
    const rings = line.map((c, i) => {
        const t = i / (line.length - 1)
        const [a, b] = [line[Math.max(i - 1, 0)], line[Math.min(i + 1, line.length - 1)]]
        const along = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]])
        const lean = dot(side, along)
        side = norm([side[0] - along[0] * lean, side[1] - along[1] * lean, side[2] - along[2] * lean])
        const other = cross(along, side)
        return Array.from({ length: sides }, (_, j) => {
            const angle = ((j + (i % 2) * 0.5) / sides) * TAU
            const r = radius(t) * (1 + (kit.rand() - 0.5) * 0.06)
            const at = (k: number) => c[k] + r * (Math.cos(angle) * side[k] + Math.sin(angle) * other[k])
            return kit.vert(seat([at(0), at(1), at(2)]), lag(t))
        })
    })
    const mid = (n: number) => seat([0, 1, 2].map((k) => (line[n][k] + line[n - 1][k]) / 2) as V3)
    skin(kit, rings, tint, (t) => 0.45 + 0.4 * t, mid)
}

/** Валик вокруг края: опушка или отворот, от h0 до h1, толщиной `thick` */
export function band(kit: HeadwearKit, h0: number, h1: number, thick: number, sides: number, tint: number) {
    const mid = (h0 + h1) / 2
    const profile = [
        [h0 + 0.02, 1 - thick],
        [h0, 1 + thick * 0.3],
        [mid, 1 + thick],
        [h1, 1 + thick * 0.3],
        [h1 - 0.02, 1 - thick],
    ]
    const rings = profile.map(([h, r], n) =>
        Array.from({ length: sides }, (_, j) => {
            const angle = ((j + (n % 2) * 0.5) / sides) * TAU
            return kit.vert(seat([r * Math.sin(angle), h + (kit.rand() - 0.5) * 0.02, r * Math.cos(angle)]))
        }),
    )
    const core = (_: number, j: number) => {
        const angle = ((j + 0.5) / sides) * TAU
        return seat([(1 - thick) * Math.sin(angle), mid, (1 - thick) * Math.cos(angle)])
    }
    skin(kit, rings, tint, () => 0.45, core)
}

/** Пушистый шар; центр — в координатах посадки, радиус — в размерах головы */
export function pompom(kit: HeadwearKit, centre: V3, radius: number, lag: number, tint: number, points = 110) {
    const c = seat(centre)
    const dirs = Array.from({ length: points }, (_, i): V3 => {
        const y = 1 - (2 * (i + 0.5)) / points
        const r = Math.sqrt(1 - y * y)
        return [r * Math.cos(GOLDEN * i), y, r * Math.sin(GOLDEN * i)]
    })
    const ids = dirs.map((d, i) => {
        const r = radius * (1 + (i % 3 === 0 ? 0.18 : -0.06) + (kit.rand() - 0.5) * 0.12)
        return kit.vert([c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r], lag)
    })
    for (const [a, b, d] of hull3(dirs)) kit.tri(ids[a], ids[b], ids[d], tint, 0.85, c)
}

/** Кривая Безье третьей степени, `steps` отрезков */
export function curve(p: [V3, V3, V3, V3], steps: number): V3[] {
    return Array.from({ length: steps + 1 }, (_, i) => {
        const t = i / steps
        const u = 1 - t
        const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]
        return [0, 1, 2].map((k) => p.reduce((sum, q, j) => sum + q[k] * w[j], 0)) as V3
    })
}
