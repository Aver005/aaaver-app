/**
 * Низкополигональный бюст для первого экрана: гранёная голова, шея с плечами и кудри комками.
 * Форма лица задана функцией расстояния (сглаженное объединение простых тел); вершины сетки
 * снимаются с неё лучами, а грани даёт выпуклая оболочка направлений этих лучей.
 * Единицы условные: голова высотой около 2, x вправо, y вверх, z к зрителю.
 */

export type V3 = [number, number, number]

/** ступеней отставания кудрей от головы: 0 держится за голову, LAGS - 1 запаздывает сильнее всех */
export const LAGS = 24

/** материал грани */
export const SKIN = 0
export const HAIR = 1
export const INK = 2
/** белок глаза и блик в нём: всегда светлые, тон от света не зависит */
export const WHITE = 3
export const SPARK = 4

export interface Head {
    /** вершины, xyz подряд */
    verts: Float32Array
    /** ступень отставания вершины */
    lag: Uint8Array
    /** грани: три номера вершин подряд, обход против часовой, если смотреть снаружи */
    tris: Uint16Array
    mat: Uint8Array
    /** когда грань появляется при первом показе, 0…1 */
    born: Float32Array
    /** насколько грань уходит в чёрный: кончик локона темнеет до цвета линии, в которую переходит */
    ink: Float32Array
    /** кончик локона и точка чуть раньше на его оси: отсюда и в эту сторону продолжается линия */
    tip: V3
    tipBack: V3
}

/** детерминированный генератор: голова одинакова при каждой загрузке */
function mulberry(seed: number) {
    return () => {
        seed |= 0
        seed = (seed + 0x6d2b79f5) | 0
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

const norm = (v: V3): V3 => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1
    return [v[0] / l, v[1] / l, v[2] / l]
}
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

/** сглаженный минимум: тела срастаются без шва, k — ширина перехода */
function smin(a: number, b: number, k: number) {
    const h = Math.max(k - Math.abs(a - b), 0) / k
    return Math.min(a, b) - h * h * k * 0.25
}

/** приближённое расстояние до эллипсоида */
function ell(x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number) {
    const k = Math.hypot((x - cx) / rx, (y - cy) / ry, (z - cz) / rz)
    return (k - 1) * Math.min(rx, ry, rz)
}

/** левая от зрителя бровь приподнята: узнаваемый скептический взгляд */
const browLift = (x: number) => (x < 0 ? 0.07 * Math.min(1, -x / 0.3) : 0)
const browY = (x: number) => 0.3 + browLift(x) + 0.035 * Math.sin(Math.min(Math.abs(x) / 0.5, 1) * Math.PI)

/** расстояние до поверхности головы без шеи; x берётся по модулю там, где лицо симметрично */
function sdf(x: number, y: number, z: number) {
    const ax = Math.abs(x)
    let d = ell(x, y, z, 0, 0.16, -0.06, 0.78, 0.84, 0.9)
    d = smin(d, ell(x, y, z, 0, -0.34, 0.1, 0.6, 0.7, 0.66), 0.3)
    d = smin(d, ell(x, y, z, 0, -0.9, 0.36, 0.2, 0.17, 0.2), 0.22)
    // скулы и надбровья
    d = smin(d, ell(ax, y, z, 0.4, -0.13, 0.5, 0.22, 0.2, 0.22), 0.2)
    d = smin(d, ell(ax, y - browLift(x), z, 0.26, 0.27, 0.7, 0.26, 0.085, 0.12), 0.14)
    // глазницы вдавлены
    const socket = ell(ax, y, z, 0.3, 0.09, 0.86, 0.2, 0.14, 0.17)
    const h = Math.max(0.1 - Math.abs(-socket - d), 0) / 0.1
    d = Math.max(-socket, d) + h * h * 0.025
    // нос: спинка, кончик, крылья
    d = smin(d, ell(x, y, z, 0, -0.02, 0.76, 0.085, 0.22, 0.14), 0.1)
    d = smin(d, ell(x, y, z, 0, -0.23, 0.92, 0.105, 0.1, 0.14), 0.09)
    d = smin(d, ell(ax, y, z, 0.1, -0.26, 0.8, 0.07, 0.06, 0.08), 0.06)
    // губы
    d = smin(d, ell(x, y, z, 0, -0.475, 0.73, 0.19, 0.045, 0.1), 0.06)
    d = smin(d, ell(x, y, z, 0, -0.555, 0.7, 0.15, 0.05, 0.1), 0.06)
    return d
}

/** центр, из которого голова видна вся: лучи отсюда пересекают поверхность один раз */
const ORIGIN: V3 = [0, -0.15, 0]

/** точка поверхности головы по направлению из центра */
function surface(d: V3): V3 {
    let t = 2.4
    for (let i = 0; i < 48; i++) {
        const dist = sdf(ORIGIN[0] + d[0] * t, ORIGIN[1] + d[1] * t, ORIGIN[2] + d[2] * t)
        if (dist < 0.0025) break
        t -= dist * 0.8
    }
    return [ORIGIN[0] + d[0] * t, ORIGIN[1] + d[1] * t, ORIGIN[2] + d[2] * t]
}

/** точка поверхности лица над (x, y), приподнятая на lift: на неё ложатся брови, глаза и рот */
function onFace(x: number, y: number, lift: number): V3 {
    let z = 1.6
    for (let i = 0; i < 48; i++) {
        const dist = sdf(x, y, z)
        if (dist < 0.0025) break
        z -= dist * 0.8
    }
    return [x, y, z + lift]
}

/** выпуклая оболочка точек в пространстве: грани тройками номеров, обход против часовой снаружи */
function hull3(p: V3[]): number[][] {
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

/** опорные точки лица (x, y); при x > 0 точка ставится с обеих сторон */
const FACE_POINTS: [number, number][] = [
    // нос: переносица, спинка, кончик, под носом, бока и крылья
    [0, 0.12], [0, -0.06], [0, -0.23], [0, -0.34], [0.09, -0.04], [0.12, -0.27],
    // лоб и надбровья
    [0, 0.3], [0.15, 0.31], [0.33, 0.35], [0.5, 0.27], [0, 0.58], [0.3, 0.58], [0.52, 0.5], [0.64, 0.18],
    // глазницы: углы, верх и низ
    [0.14, 0.09], [0.47, 0.09], [0.3, 0.18], [0.3, 0.0],
    // скулы и щёки
    [0.44, -0.12], [0.54, -0.3], [0.3, -0.3],
    // рот и подбородок
    [0.2, -0.51], [0, -0.46], [0, -0.575], [0, -0.67], [0, -0.98], [0.17, -0.9], [0.4, -0.64], [0.56, -0.38],
]

const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const PHI = (1 + Math.sqrt(5)) / 2
/** икосаэдр: из него делается каждый комок кудрей */
const ICO_V: V3[] = (
    [
        [-1, PHI, 0],
        [1, PHI, 0],
        [-1, -PHI, 0],
        [1, -PHI, 0],
        [0, -1, PHI],
        [0, 1, PHI],
        [0, -1, -PHI],
        [0, 1, -PHI],
        [PHI, 0, -1],
        [PHI, 0, 1],
        [-PHI, 0, -1],
        [-PHI, 0, 1],
    ] as V3[]
).map(norm)
const ICO_F = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
]

/** выталкивает точку из объёма причёски: он шире черепа, особенно на уровне щёк */
function pushOut(p: V3) {
    const cheek = Math.exp(-((p[1] + 0.25) ** 2) / 0.5)
    const m = 1.12 + 0.16 * cheek
    const q = Math.hypot(p[0] / (0.8 * m), (p[1] - 0.05) / (0.98 * m), p[2] / (0.9 * m))
    if (q >= 1 || q === 0) return
    p[0] /= q
    p[1] = 0.05 + (p[1] - 0.05) / q
    p[2] /= q
}

export function makeHead(seed = 11): Head {
    const rand = mulberry(seed)
    const verts: number[] = []
    const lag: number[] = []
    const tris: number[] = []
    const mat: number[] = []
    const born: number[] = []
    const vert = (p: V3, level = 0) => {
        verts.push(p[0], p[1], p[2])
        lag.push(level)
        return lag.length - 1
    }
    /** грань с обходом наружу относительно точки `from` */
    const ink: number[] = []
    const tri = (a: number, b: number, c: number, material: number, at: number, from: V3, dark = 0) => {
        const get = (i: number): V3 => [verts[i * 3], verts[i * 3 + 1], verts[i * 3 + 2]]
        const [pa, pb, pc] = [get(a), get(b), get(c)]
        const out = dot(cross(sub(pb, pa), sub(pc, pa)), sub(pa, from)) >= 0
        tris.push(a, out ? b : c, out ? c : b)
        mat.push(material)
        born.push(at)
        ink.push(dark)
    }

    // голова: вершины по направлениям из центра
    const dirs: V3[] = [
        [1, 1, 1],
        [1, -1, -1],
        [-1, 1, -1],
        [-1, -1, 1],
    ].map((d) => norm(d as V3))
    // опорные точки лица: грани проходят по ним, поэтому нос, брови, скулы и губы очерчены намеренно
    for (const [x, y] of FACE_POINTS) {
        for (const sx of x === 0 ? [1] : [-1, 1]) dirs.push(norm(sub(onFace(sx * x, y, 0), ORIGIN)))
    }
    const keyed = dirs.length
    // остальная голова: ровная россыпь, но не вплотную к опорным точкам, иначе выйдут грани-щепки
    for (let i = 0; i < 130; i++) {
        const y = 1 - (2 * (i + 0.5)) / 130
        const r = Math.sqrt(1 - y * y)
        const a = GOLDEN * i + (rand() - 0.5) * 0.4
        const d = norm([r * Math.cos(a), y + (rand() - 0.5) * 0.06, r * Math.sin(a)])
        if (dirs.slice(4, keyed).every((q) => dot(q, d) < 0.972)) dirs.push(d)
    }
    const first = lag.length
    for (const d of dirs) vert(surface(d))
    for (const f of hull3(dirs)) {
        const y = (verts[(first + f[0]) * 3 + 1] + 1) / 2
        tri(first + f[0], first + f[1], first + f[2], SKIN, 0.3 * (1 - Math.max(0, Math.min(1, y))), ORIGIN)
    }

    // брови, глаза и рот: пластинки чуть над поверхностью
    const plate = (points: [number, number][], lift: number, material = INK) => {
        const ids = points.map(([x, y]) => vert(onFace(x, y, lift)))
        for (let i = 1; i < ids.length - 1; i++) tri(ids[0], ids[i], ids[i + 1], material, 0.35, ORIGIN)
    }
    const around = (cx: number, cy: number, r: number, n: number): [number, number][] =>
        Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * Math.PI * 2), cy + r * Math.sin((i / n) * Math.PI * 2)])
    for (const side of [-1, 1]) {
        const b = (x: number, dy: number): [number, number] => [side * x, browY(side * x) + dy]
        plate([b(0.12, 0.012), b(0.3, 0.045), b(0.49, -0.01), b(0.47, -0.04), b(0.3, -0.008), b(0.13, -0.03)], 0.03)
        // глаз: светлый миндаль белка, круглая радужка и блик; сплошные чёрные щели смотрелись пугающе.
        // Глаза и зрачки крупные — как в жизни
        const e = (x: number, y: number): [number, number] => [side * x, y]
        const lid: [number, number][] = [e(0.136, 0.083), e(0.224, 0.167), e(0.361, 0.174), e(0.474, 0.102)]
        plate([lid[0], lid[1], lid[2], lid[3], e(0.361, 0.018), e(0.224, 0.011)], 0.012, WHITE)
        plate(around(side * 0.302, 0.094, 0.058, 10), 0.016)
        plate(around(side * 0.302 - 0.02, 0.114, 0.016, 5), 0.02, SPARK)
        // верхнее веко — ровная тонкая полоска по краю белка; с утолщением к углу и ресницами выходило женственно
        for (let i = 0; i < lid.length - 1; i++) {
            const [a, b] = [lid[i], lid[i + 1]]
            plate([a, b, [b[0], b[1] + 0.006], [a[0], a[1] + 0.006]], 0.014)
        }
    }
    // губы поджаты и чуть уведены в сторону
    plate(
        [
            [-0.17, -0.525],
            [0.02, -0.5],
            [0.2, -0.498],
            [0.02, -0.535],
        ],
        0.014,
    )

    // шея и плечи: кольца, каждое следующее шире; низ уходит в растворение
    const rings: [number, number, number, number][] = [
        [-0.72, 0.34, 0.34, -0.14],
        [-1.16, 0.37, 0.36, -0.16],
        [-1.42, 0.98, 0.5, -0.2],
        [-2.3, 1.3, 0.62, -0.22],
    ]
    const SIDES = 9
    const ring = rings.map(([y, rx, rz, cz], n) =>
        Array.from({ length: SIDES }, (_, j) => {
            const a = ((j + (n % 2) * 0.5) / SIDES) * Math.PI * 2
            return vert([rx * Math.sin(a), y + (rand() - 0.5) * 0.06, cz + rz * Math.cos(a)])
        }),
    )
    for (let n = 0; n < rings.length - 1; n++) {
        const axis: V3 = [0, (rings[n][0] + rings[n + 1][0]) / 2, -0.18]
        for (let j = 0; j < SIDES; j++) {
            const k = (j + 1) % SIDES
            tri(ring[n][j], ring[n][k], ring[n + 1][j], SKIN, 0.05, axis)
            tri(ring[n][k], ring[n + 1][k], ring[n + 1][j], SKIN, 0.05, axis)
        }
    }

    /**
     * Гранёная трубка вдоль линии: кольца по AROUND вершин, грани между соседними кольцами.
     * Сечение ставится поперёк самой линии, а не поперёк её оси: иначе на витках трубка сплющивается в ленту.
     */
    const AROUND = 4
    const tube = (line: V3[], ring: (t: number) => { thick: number; level: number; born: number; dark: number }) => {
        let frame: V3 = [0, 0, 1]
        let prev: number[] = []
        for (let i = 0; i < line.length; i++) {
            const t = i / (line.length - 1)
            const centre = line[i]
            const along = norm(sub(line[Math.min(i + 1, line.length - 1)], line[Math.max(i - 1, 0)]))
            const lean = dot(frame, along)
            frame = norm([frame[0] - along[0] * lean, frame[1] - along[1] * lean, frame[2] - along[2] * lean])
            const other = cross(along, frame)
            const r = ring(t)
            const ids = Array.from({ length: AROUND }, (_, j) => {
                const b = (j / AROUND) * Math.PI * 2
                return vert(
                    [
                        centre[0] + r.thick * (Math.cos(b) * frame[0] + Math.sin(b) * other[0]),
                        centre[1] + r.thick * (Math.cos(b) * frame[1] + Math.sin(b) * other[1]),
                        centre[2] + r.thick * (Math.cos(b) * frame[2] + Math.sin(b) * other[2]),
                    ],
                    r.level,
                )
            })
            if (i > 0) {
                const back = line[i - 1]
                const mid: V3 = [(centre[0] + back[0]) / 2, (centre[1] + back[1]) / 2, (centre[2] + back[2]) / 2]
                for (let j = 0; j < AROUND; j++) {
                    const n = (j + 1) % AROUND
                    tri(prev[j], prev[n], ids[j], HAIR, r.born, mid, r.dark)
                    tri(prev[n], ids[n], ids[j], HAIR, r.born, mid, r.dark)
                }
            }
            prev = ids
        }
    }

    // 48 шагов на прядь: около 12 колец на виток, витки плавные; при 60 кадр дорожал почти вдвое против 40
    const STEPS = 48

    /** ось пряди: растёт из головы по направлению d, огибает объём причёски, расходится от пробора и падает вниз */
    const grow = (d: V3, side: number, length: number, steps = STEPS) => {
        const root: V3 = [0.8 * d[0], 0.05 + 0.98 * d[1], 0.9 * d[2] - 0.04]
        const h = length / steps
        const p: V3 = [root[0], root[1], root[2]]
        let v = norm([root[0] / 0.64 + side * 0.4, root[1], root[2] / 0.81 + (d[2] > 0 ? 0.3 : 0)])
        const points: V3[] = []
        const along: V3[] = []
        for (let i = 0; i <= steps; i++) {
            if (i > 0) {
                p[0] += v[0] * h
                p[1] += v[1] * h
                p[2] += v[2] * h
                pushOut(p)
                v[1] -= 2.6 * h
                // спереди пряди расходятся от пробора и не закрывают лицо
                if (p[2] > 0.1 && p[1] > -1) v[0] += side * 3.4 * h * Math.exp(-(p[0] * p[0]) / 0.4)
                v = norm(v)
            }
            points.push([p[0], p[1], p[2]])
            along.push(v)
        }
        return { points, along }
    }

    /**
     * Пружина вокруг оси пряди: рамка витка переносится вдоль оси, чтобы спираль не перекручивалась.
     * У корня виток раскрывается из нуля, иначе прядь висит рядом с головой; fade гасит витки к кончику.
     */
    const spring = (axis: { points: V3[]; along: V3[] }, coil: number, turns: number, phase: number, fade: (t: number) => number) => {
        const v0 = axis.along[0]
        let u = norm(cross(v0, Math.abs(v0[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]))
        return axis.points.map((p, i): V3 => {
            const v = axis.along[i]
            const lean = dot(u, v)
            u = norm([u[0] - v[0] * lean, u[1] - v[1] * lean, u[2] - v[2] * lean])
            const w = cross(v, u)
            const s = i / (axis.points.length - 1)
            const r = coil * Math.min(1, s * 4) * fade(s)
            const a = phase + Math.PI * 2 * turns * s
            return [
                p[0] + r * (Math.cos(a) * u[0] + Math.sin(a) * w[0]),
                p[1] + r * (Math.cos(a) * u[1] + Math.sin(a) * w[1]),
                p[2] + r * (Math.cos(a) * u[2] + Math.sin(a) * w[2]),
            ]
        })
    }

    // кудри растут из головы, расходятся от пробора и падают вниз. 60% прядей — пружины, как локон,
    // уходящий в линию, остальные — комки-икосаэдры: так этот локон выглядит одним из многих
    // корни ровной сеткой Фибоначчи по всей голове: при случайных местах причёска выходила перекошенной,
    // с проплешинами сзади и на макушке
    const ROOTS = 190
    let made = 0
    for (let n = 0; n < ROOTS; n++) {
        const dy = 1 - (2 * (n + 0.5)) / ROOTS
        // ниже затылка волосы не растут
        if (dy < -0.1) break
        const az = GOLDEN * n
        const dr = Math.sqrt(Math.max(1 - dy * dy, 0))
        const d: V3 = [dr * Math.sin(az), dy, dr * Math.cos(az)]
        // окно лица: тут волосы не растут
        if (d[2] > 0.3 && d[1] < 0.66) continue
        made++
        const side = Math.abs(d[0]) < 0.075 ? (rand() < 0.5 ? -1 : 1) : Math.sign(d[0])
        const length = 1.15 + 0.6 * rand() + 0.6 * Math.max(d[1], 0)
        const axis = grow(d, side, length)
        // три пружины на каждые пять прядей, по порядку: соседние пряди на сетке разные, и обе стороны поровну
        if (made % 5 < 3) {
            const line = spring(axis, 0.1 + 0.05 * rand(), length * (1.5 + 0.4 * rand()), rand() * Math.PI * 2, () => 1)
            const start = 0.3 + rand() * 0.1
            tube(line, (t) => ({
                thick: 0.075 - 0.03 * t,
                level: Math.round(Math.pow(t, 1.2) * (LAGS - 1)),
                born: start + 0.6 * t,
                dark: 0,
            }))
            continue
        }
        const every = Math.round(STEPS / (5 + Math.round(rand())))
        axis.points.forEach((p, i) => {
            if (i % every !== 0) return
            const s = i / STEPS
            const size = 0.3 - 0.13 * s + (rand() - 0.5) * 0.05
            const level = Math.round(Math.pow(s, 1.2) * (LAGS - 1))
            const ids = ICO_V.map((q) => {
                const k = size * (0.7 + 0.5 * rand())
                return vert([p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k], level)
            })
            for (const f of ICO_F) tri(ids[f[0]], ids[f[1]], ids[f[2]], HAIR, 0.3 + 0.6 * s + rand() * 0.1, p)
        })
    }

    // локон, уходящий в линию: обычная прядь с правого края причёски — тот же рост, та же тяжесть и тот же размер
    // витков, что у соседних пружин; только она самая длинная и к концу распрямляется в волосок
    // длина 1.8: кончик выше зоны, где низ бюста растворяется маской, иначе хвост пропадал и линия начиналась из пустоты
    const MAIN = 1.8
    const mainAxis = grow(norm([0.97, 0.12, 0.22]), 1, MAIN, Math.round((STEPS * MAIN) / 1.6))
    const mainLine = spring(mainAxis, 0.13, MAIN * 1.7, 0.6, (t) => (t < 0.6 ? 1 : t > 0.88 ? 0 : Math.pow(1 - (t - 0.6) / 0.28, 2)))
    tube(mainLine, (t) => ({
        // толщина как у соседних пружин, с середины сужается до волоска (около 1.5px на экране)
        thick: t < 0.55 ? 0.075 - 0.03 * t : 0.0055 + (0.075 - 0.03 * 0.55 - 0.0055) * Math.pow(1 - (t - 0.55) / 0.45, 1.6),
        level: Math.round(Math.pow(t, 1.2) * (LAGS - 1)),
        born: 0.4 + 0.55 * t,
        dark: Math.pow(Math.max(0, (t - 0.55) / 0.45), 1.5),
    }))
    const tipAt = mainAxis.points.length - 1

    return {
        verts: Float32Array.from(verts),
        lag: Uint8Array.from(lag),
        tris: Uint16Array.from(tris),
        mat: Uint8Array.from(mat),
        born: Float32Array.from(born),
        ink: Float32Array.from(ink),
        // на последних шагах витков уже нет, линия пружины совпадает с осью и идёт почти отвесно
        tip: mainAxis.points[tipAt],
        tipBack: mainAxis.points[tipAt - 3],
    }
}
