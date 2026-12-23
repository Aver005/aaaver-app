/** Кирпичики низкополигональных моделей: векторы, выпуклая оболочка, повторяемая случайность */

export type V3 = [number, number, number]

/** золотой угол: ровная россыпь точек по сфере */
export const GOLDEN = Math.PI * (3 - Math.sqrt(5))

/** детерминированный генератор: картинка одинакова при каждой загрузке */
export function mulberry(seed: number) {
    return () => {
        seed |= 0
        seed = (seed + 0x6d2b79f5) | 0
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

export const norm = (v: V3): V3 => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1
    return [v[0] / l, v[1] / l, v[2] / l]
}
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

/** выпуклая оболочка точек в пространстве: грани тройками номеров, обход против часовой снаружи */
export function hull3(p: V3[]): number[][] {
    const inside: V3 = [0, 0, 0]
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) inside[k] += p[i][k] / 4
    let faces: number[][] = []
    const normal = (f: number[]) => cross(sub(p[f[1]], p[f[0]]), sub(p[f[2]], p[f[0]]))
    for (const f of [
        [0, 1, 2],
        [0, 1, 3],
        [0, 2, 3],
        [1, 2, 3],
    ]) {
        faces.push(dot(normal(f), sub(p[f[0]], inside)) < 0 ? [f[0], f[2], f[1]] : f)
    }
    for (let i = 4; i < p.length; i++) {
        const seen = faces.filter((f) => dot(normal(f), sub(p[i], p[f[0]])) > 1e-10)
        if (seen.length === 0) continue
        // рёбра видимых граней; у края видимой области обратного ребра среди них нет
        const edges = new Set<string>()
        for (const f of seen) for (let k = 0; k < 3; k++) edges.add(`${f[k]},${f[(k + 1) % 3]}`)
        faces = faces.filter((f) => !seen.includes(f))
        for (const f of seen) {
            for (let k = 0; k < 3; k++) {
                const a = f[k]
                const b = f[(k + 1) % 3]
                if (!edges.has(`${b},${a}`)) faces.push([a, b, i])
            }
        }
    }
    return faces
}
