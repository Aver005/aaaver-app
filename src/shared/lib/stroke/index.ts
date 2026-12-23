/**
 * Какие доли линии нарисованы её штрихом. Линии сайта дорисовываются через stroke-dashoffset,
 * поэтому видимую часть можно узнать у самой линии, не спрашивая того, кто её рисует.
 * `length` — длина в единицах штриха: `pathLength`, если он задан, иначе длина пути.
 */
export function drawnParts(dasharray: string, dashoffset: string, length: number): (u: number) => boolean {
    const dashes = dasharray === 'none' ? [] : dasharray.split(/[\s,]+/).map(parseFloat)
    const period = dashes.reduce((sum, d) => sum + d, 0)
    const offset = parseFloat(dashoffset) || 0
    if (!period) return () => true
    return (u) => {
        let t = (((u * length + offset) % period) + period) % period
        for (let i = 0; i < dashes.length; i++) {
            if (t < dashes[i]) return i % 2 === 0
            t -= dashes[i]
        }
        return false
    }
}
