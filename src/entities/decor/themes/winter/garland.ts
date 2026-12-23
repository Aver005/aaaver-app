import { BLACK, WHITE, mix, css, rgb, type RGB } from '@/shared/lib/color'
import type { Garland } from '../../model/types'
import { BulbIcon, TwistIcon } from './GarlandIcons'

const GREY: RGB = [120, 120, 120]
const SOCKET: RGB = [205, 205, 205]

type Point = readonly [number, number]

function facet(g: CanvasRenderingContext2D, points: Point[], color: string) {
    g.fillStyle = color
    g.beginPath()
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.fill()
}

/** контур лампочки от цоколя к кончику */
const GLASS: Point[] = [[4.6, 2], [8.4, 3.7], [12, 2.8], [15.4, 0], [12, -2.8], [8.4, -3.7], [4.6, -2]]
const HEART: Point = [9, 0.4]

/** Приглушённые: на белом фоне огонь виден только цветом стекла, на чёрном он светлее */
export const garland: Garland = {
    colors: {
        light: ['#b34a42', '#cf9a3c', '#54875c', '#54789e'].map(rgb),
        dark: ['#d9675c', '#e8bb68', '#7db386', '#7ea6cf'].map(rgb),
    },
    looks: [
        {
            id: 'bulbs',
            label: { ru: 'Лампочки', en: 'Bulbs' },
            Icon: BulbIcon,
            step: 46,
            glow: { radius: 24, lift: 10, alpha: { light: 0.42, dark: 0.52 } },
            // стекло гранёное, как бюст: светлая и тёмная половины
            bulb(g, { color, lum, alpha, dark }) {
                g.fillStyle = css(dark ? SOCKET : BLACK, alpha)
                g.fillRect(0, -1.7, 4.8, 3.4)
                const dim = mix(color, dark ? BLACK : GREY, 0.45 * (1 - lum))
                const glass = dark ? mix(dim, WHITE, 0.12 * lum) : dim
                facet(g, GLASS, css(glass, alpha))
                facet(g, [...GLASS.slice(0, 4), HEART], css(mix(glass, WHITE, 0.3), alpha))
                facet(g, [...GLASS.slice(3, 6), HEART], css(mix(glass, BLACK, 0.16), alpha))
            },
        },
        {
            id: 'twist',
            label: { ru: 'Обмотка', en: 'Twist' },
            Icon: TwistIcon,
            step: 34,
            sway: 8,
            glow: { radius: 17, lift: 0, alpha: { light: 0.4, dark: 0.5 } },
            bulb(g, { color, lum, alpha, dark }) {
                g.fillStyle = css(dark ? mix(color, WHITE, 0.25 * lum) : color, alpha * (0.62 + 0.38 * lum))
                g.beginPath()
                g.arc(0, 0, 3.3, 0, Math.PI * 2)
                g.fill()
            },
        },
    ],
}
