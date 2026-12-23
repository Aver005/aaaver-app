import { rgb } from '@/shared/lib/color'
import type { Fall } from '../../model/types'

const RAY = Math.PI / 3

/** Снежинки с лучами: круглые серые точки на белом фоне выглядят как пепел */
export const snow: Fall = {
    size: [1.6, 7.2],
    speed: [16, 40],
    sway: 9,
    spin: 0.25,
    area: 9500,
    colors: {
        light: [rgb('#bcbcbc'), rgb('#686868')],
        dark: [rgb('#969696'), rgb('#ffffff')],
    },
    particle(g, size, near) {
        g.lineWidth = near > 0.2 ? 1.15 : 1
        g.beginPath()
        for (let k = 0; k < 6; k++) {
            const [x, y] = [Math.cos(k * RAY) * size, Math.sin(k * RAY) * size]
            g.moveTo(0, 0)
            g.lineTo(x, y)
            // веточки различимы только у близких
            if (near < 0.2) continue
            for (const turn of [-0.85, 0.85]) {
                g.moveTo(x * 0.52, y * 0.52)
                g.lineTo(x * 0.52 + Math.cos(k * RAY + turn) * size * 0.36, y * 0.52 + Math.sin(k * RAY + turn) * size * 0.36)
            }
        }
        g.stroke()
    },
    heap: {
        height: [13, 24],
        life: [46, 76],
        colors: {
            light: [rgb('#b0b0b0'), rgb('#eeeeee')],
            dark: [rgb('#969696'), rgb('#ffffff')],
        },
    },
}
