import type { ComponentType } from 'react'
import type { RGB } from '@/shared/lib/color'
import type { L10n } from '@/shared/i18n'
import type { V3 } from '@/shared/lib/mesh'

/**
 * Тема — набор украшений на один праздник. Каждое поле — место на сайте, куда можно что-то повесить.
 * Все места необязательны: пустое остаётся таким, каким сайт выглядит без праздника.
 */
export interface DecorTheme {
    /** убор на 3D-бюсте первого экрана */
    headwear?: Headwear
    /** украшение на завитке логотипа; рисуется поверх значка 1em × 1em */
    LogoMark?: ComponentType
    /** строка под статусом первого экрана */
    HeroNote?: ComponentType
    /** огни на локоне, который идёт через всю страницу */
    garland?: Garland
    /** то, что падает по боковым полям и оседает на границах секций */
    fall?: Fall
    /** чем кончается нить внизу страницы вместо локона; ставится в поток нити */
    Finale?: ComponentType
}

/** Пара цветов по тону секции: на светлой и на чёрной одно и то же видно по-разному */
export interface ByTone<T> {
    light: T
    dark: T
}

// --- убор ---

export interface Headwear {
    /** до четырёх цветов; грани ссылаются на них по номеру */
    tints: string[]
    /** куда сдвинуть вершину волос, чтобы она не проткнула убор */
    press(p: V3): V3
    build(kit: HeadwearKit): void
    /** то, что копится сверху и осыпается при резком повороте головы */
    dust?: { color: string; seconds: number; crown: V3 }
}

export interface HeadwearKit {
    /** lagging 0…1 — насколько вершина отстаёт от головы: 0 сидит жёстко, 1 качается сильнее всех */
    vert(p: V3, lagging?: number): number
    /** born 0…1 — когда грань появляется; from — точка внутри тела, от неё считается наружная сторона */
    tri(a: number, b: number, c: number, tint: number, born: number, from: V3): void
    rand(): number
}

// --- гирлянда ---

export interface Garland {
    /** цвета огней по порядку */
    colors: ByTone<RGB[]>
    /** варианты на выбор посетителя в подвале; первый — по умолчанию */
    looks: [GarlandLook, ...GarlandLook[]]
}

export interface GarlandLook {
    id: string
    label: L10n
    Icon: ComponentType
    /** расстояние между огнями вдоль локона, px */
    step: number
    /** второй провод вьётся вокруг локона с этим размахом, огни сидят на его гребнях */
    sway?: number
    glow: { radius: number; lift: number; alpha: ByTone<number> }
    /** рисует огонь от точки крепления вдоль +x; размер и поворот уже заданы */
    bulb(g: CanvasRenderingContext2D, light: Light): void
}

export interface Light {
    color: RGB
    /** яркость 0…1 */
    lum: number
    alpha: number
    dark: boolean
}

// --- падающее ---

export interface Fall {
    /** границы [от, до]; крупное считается близким и падает быстрее */
    size: [number, number]
    speed: [number, number]
    /** снос вбок, px/с */
    sway: number
    /** вращение, рад/с */
    spin: number
    /** площадь поля в px² на одну частицу */
    area: number
    /** [далёкое, близкое] */
    colors: ByTone<[RGB, RGB]>
    /** частица вокруг нуля; цвет заливки и обводки уже выставлен */
    particle(g: CanvasRenderingContext2D, size: number, near: number): void
    /** кучки на границах секций; без них частицы просто гаснут внизу */
    heap?: Heap
}

export interface Heap {
    height: [number, number]
    /** сколько секунд живёт кучка: растёт, лежит и растворяется */
    life: [number, number]
    /** [тень, свет] */
    colors: ByTone<[RGB, RGB]>
}
