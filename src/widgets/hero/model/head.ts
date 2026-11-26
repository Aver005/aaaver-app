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
        // верхнее веко — тонкая тёмная полоска по краю белка, утолщается к внешнему углу
        for (let i = 0; i < lid.length - 1; i++) {
            const [a, b] = [lid[i], lid[i + 1]]
            const w = 0.006 + 0.005 * i
            plate([a, b, [b[0], b[1] + w], [a[0], a[1] + w]], 0.014)
        }
        // лёгкие реснички к внешнему углу: короткие клинья, отогнутые наружу и вверх
        for (const [x, y, len] of [
            [0.33, 0.175, 0.026],
            [0.385, 0.17, 0.032],
            [0.43, 0.148, 0.036],
            [0.465, 0.117, 0.03],
        ]) {
            const tip: [number, number] = e(x + len * 0.55, y + len)
            plate([e(x - 0.008, y + 0.004), e(x + 0.008, y + 0.002), tip], 0.015)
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

    // кудри растут из головы, расходятся от пробора и падают вниз. 60% прядей — пружины, как локон,
    // уходящий в линию, остальные — комки-икосаэдры: так этот локон выглядит одним из многих
    let made = 0
    while (made < 62) {
        const dy = 1 - 1.1 * Math.pow(rand(), 1.3)
        const az = rand() * Math.PI * 2
        const dr = Math.sqrt(Math.max(1 - dy * dy, 0))
        const d: V3 = [dr * Math.sin(az), dy, dr * Math.cos(az)]
        // окно лица: тут волосы не растут
        if (d[2] > 0.3 && d[1] < 0.66) continue
        made++
        const root: V3 = [0.8 * d[0], 0.05 + 0.98 * d[1], 0.9 * d[2] - 0.04]
        const side = Math.abs(root[0]) < 0.06 ? (rand() < 0.5 ? -1 : 1) : Math.sign(root[0])
        const length = 1.15 + 0.6 * rand() + 0.6 * Math.max(d[1], 0)
        // 48 шагов: около 12 колец на виток, витки плавные; при 60 кадр дорожал почти вдвое против 40
        const STEPS = 48
        const h = length / STEPS
        const p: V3 = [root[0], root[1], root[2]]
        let v = norm([root[0] / 0.64 + side * 0.4, root[1], root[2] / 0.81 + (d[2] > 0 ? 0.3 : 0)])
        const every = Math.round(STEPS / (5 + Math.round(rand())))
        const coiled = rand() < 0.6
        // пружина: витки вокруг оси пряди; рамка витка переносится вдоль оси, чтобы спираль не перекручивалась
        const spiral: V3[] = []
        const coil = 0.1 + 0.05 * rand()
        const turns = length * (1.5 + 0.4 * rand())
        const phase = rand() * Math.PI * 2
        let u = norm(cross(v, Math.abs(v[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]))
        for (let i = 0; i <= STEPS; i++) {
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
            if (coiled) {
                const lean = dot(u, v)
                u = norm([u[0] - v[0] * lean, u[1] - v[1] * lean, u[2] - v[2] * lean])
                const w = cross(v, u)
                const s = i / STEPS
                // у корня виток раскрывается из нуля: прядь выходит из головы, а не висит рядом
                const r = coil * Math.min(1, s * 4)
                const a = phase + Math.PI * 2 * turns * s
                spiral.push([
                    p[0] + r * (Math.cos(a) * u[0] + Math.sin(a) * w[0]),
                    p[1] + r * (Math.cos(a) * u[1] + Math.sin(a) * w[1]),
                    p[2] + r * (Math.cos(a) * u[2] + Math.sin(a) * w[2]),
                ])
                continue
            }
            if (i % every !== 0) continue
            const s = i / STEPS
            const size = 0.3 - 0.13 * s + (rand() - 0.5) * 0.05
            const level = Math.round(Math.pow(s, 1.2) * (LAGS - 1))
            const centre: V3 = [p[0], p[1], p[2]]
            const ids = ICO_V.map((q) => {
                const k = size * (0.7 + 0.5 * rand())
                return vert([p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k], level)
            })
            for (const f of ICO_F) tri(ids[f[0]], ids[f[1]], ids[f[2]], HAIR, 0.3 + 0.6 * s + rand() * 0.1, centre)
        }
        if (coiled) {
            const start = 0.3 + rand() * 0.1
            tube(spiral, (t) => ({
                thick: 0.075 - 0.03 * t,
                level: Math.round(Math.pow(t, 1.2) * (LAGS - 1)),
                born: start + 0.6 * t,
                dark: 0,
            }))
        }
    }

    // локон: гранёная пружина висит справа от причёски (её край на 1.7 от центра), к концу сужается в волосок
    const ease = (t: number) => t * t * (3 - 2 * t)
    const LEAD = 0.24
    // корень глубоко в причёске, чтобы начало локона не показывалось ни при каком повороте головы
    const FROM: V3 = [0.9, 0.5, 0.35]
    const BEND: V3 = [1.78, 0.62, 0.4]
    const TOP: V3 = [1.78, 0.18, 0.42]
    /** ось локона: дугой из причёски наружу и вниз, дальше отвесно */
    const axis = (t: number): V3 => {
        if (t >= LEAD) return [TOP[0], TOP[1] - (1.3 * (t - LEAD)) / (1 - LEAD), TOP[2]]
        // квадратичная кривая через BEND: в TOP она приходит уже отвесно, без излома
        const u = t / LEAD
        const m = 1 - u
        return [0, 1, 2].map((k) => m * m * FROM[k] + 2 * m * u * BEND[k] + u * u * TOP[k]) as V3
    }
    /** линия самой пружины: витки раскрываются на выходе и сходят на нет к кончику */
    const spring = (t: number): V3 => {
        const p = axis(t)
        // к кончику витки гаснут полностью: последний отрезок прямой и отвесный, линия продолжает его без крючка
        const fade = t < 0.55 ? 1 : t > 0.9 ? 0 : Math.pow(1 - (t - 0.55) / 0.35, 2)
        const r = 0.2 * ease(Math.min(1, t / LEAD)) * fade
        const turn = Math.PI * 2 * 4.5 * t
        return [p[0] + r * Math.cos(turn), p[1], p[2] + r * Math.sin(turn)]
    }
    // колец и граней в сечении мало нарочно: локон гранёный, как и весь бюст
    // комок кудрей на корне прячет начало трубки
    {
        const ids = ICO_V.map((q) => {
            const k = 0.3 * (0.75 + 0.4 * rand())
            return vert([FROM[0] + q[0] * k, FROM[1] + q[1] * k, FROM[2] + q[2] * k], 0)
        })
        for (const f of ICO_F) tri(ids[f[0]], ids[f[1]], ids[f[2]], HAIR, 0.4, FROM)
    }
    const RINGS = 84
    tube(
        Array.from({ length: RINGS + 1 }, (_, i) => spring(i / RINGS)),
        (t) => ({
            // толщина: прядь у головы, от середины сужается до волоска (около 1.5px на экране)
            thick: t < 0.45 ? 0.07 : 0.0055 + 0.0645 * Math.pow(1 - (t - 0.45) / 0.55, 1.6),
            // корень держится за голову, кончик запаздывает: при повороте локон не отрывается от причёски
            level: Math.round(Math.pow(t, 0.8) * (LAGS - 1)),
            born: 0.45 + 0.5 * t,
            dark: Math.pow(Math.max(0, (t - 0.45) / 0.55), 1.5),
        }),
    )

    return {
        verts: Float32Array.from(verts),
        lag: Uint8Array.from(lag),
        tris: Uint16Array.from(tris),
        mat: Uint8Array.from(mat),
        born: Float32Array.from(born),
        ink: Float32Array.from(ink),
        tip: axis(1),
        tipBack: axis(0.94),
    }
}
