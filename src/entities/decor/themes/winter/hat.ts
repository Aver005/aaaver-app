import type { Headwear } from '../../model/types'
import { band, cone, curve, pompom, press } from '../../lib/headwear'

const WOOL = 0
const FUR = 1

/** Колпак: конец свисает набок и качается вслед за головой той же пружиной, что и кудри */
export const hat: Headwear = {
    tints: ['#7b5554', '#e6e2e1'],
    press: (p) => press(p, 0.85, 0.16),
    build(kit) {
        const line = curve([[0, 0.05, 0], [0, 1.15, 0], [0.6, 1.5, -0.1], [1.16, 0.5, 0.05]], 14)
        const lag = (t: number) => Math.max(0, (t - 0.25) / 0.75) ** 1.3
        cone(kit, line, (t) => 0.92 * (1 - t) ** 0.85 + 0.07, lag, 13, WOOL)
        band(kit, -0.09, 0.2, 0.12, 22, FUR)
        const [x, h, z] = line[line.length - 1]
        pompom(kit, [x + 0.03, h - 0.14, z], 0.24, 1, FUR)
    },
    dust: { color: '#ffffff', seconds: 45, crown: [0.2, 1.65, -0.2] },
}
