import { useEffect, useRef, useState } from 'react'
import { HAIR, INK, LAGS, makeHead, SKIN } from '../model/head'

const DESKTOP = '(min-width: 900px)'
/** поза покоя: голова повёрнута к имени слева */
const REST = { yaw: -0.42, pitch: 0.06 }
/** поля холста вокруг блока, в долях его стороны; то же число в CSS у .head canvas */
const MARGIN = 0.2
/** точка, вокруг которой голова поворачивается на шее */
const PIVOT_Y = -0.55
/** свет сверху слева спереди; стоит на месте, поэтому при повороте головы грани меняют тон */
const LIGHT = [-0.5, 0.62, 0.6]
/** прибавка к глубине по материалу: кожа, кудри, тёмные пластинки, белок глаза, блик */
const OVER = [0, 0, 0.22, 0.1, 0.34]

/**
 * Низкополигональный бюст на канвасе, только на широких экранах: каждая грань залита одним тоном по свету.
 * Голова поворачивается за указателем и при прокрутке, комки кудрей пружинят и затихают; без движения кадров нет.
 * Завиток с макушки уходит волоском в линию первого экрана.
 */
export function HeroHead() {
    const box = useRef<HTMLDivElement>(null)
    const canvas = useRef<HTMLCanvasElement>(null)
    const strand = useRef<SVGPathElement>(null)
    const [desktop, setDesktop] = useState(false)

    useEffect(() => {
        const mq = matchMedia(DESKTOP)
        const sync = () => setDesktop(mq.matches)
        sync()
        mq.addEventListener('change', sync)
        return () => mq.removeEventListener('change', sync)
    }, [])

    useEffect(() => {
        const el = box.current
        const cv = canvas.current
        const hair = strand.current
        const ctx = cv?.getContext('2d')
        if (!desktop || !el || !cv || !hair || !ctx) return

        const head = makeHead()
        const { verts, lag, tris, mat, born } = head
        const vcount = lag.length
        const tcount = mat.length
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches

        // повёрнутые координаты вершин и их место на экране за кадр
        const rx = new Float32Array(vcount)
        const ry = new Float32Array(vcount)
        const rz = new Float32Array(vcount)
        const px = new Float32Array(vcount)
        const py = new Float32Array(vcount)
        const key = new Float32Array(tcount)
        const tone = new Float32Array(tcount)
        const order = new Uint16Array(tcount)
        const rot = { cy: new Float32Array(LAGS), sy: new Float32Array(LAGS), cp: new Float32Array(LAGS), sp: new Float32Array(LAGS) }

        let size = 0
        let ratio = 1
        let raf = 0
        let last = 0
        const start = performance.now()
        const pointer = { x: 0, y: 0, on: false }
        // h — голова, t — самые дальние комки кудрей (догоняют голову пружиной), v — их скорость
        const s = { yawH: REST.yaw, pitchH: REST.pitch, yawT: REST.yaw, pitchT: REST.pitch, vy: 0, vp: 0, grow: still ? 1 : 0 }

        const target = () => {
            let yaw = REST.yaw
            let pitch = REST.pitch
            if (pointer.on) {
                const r = el.getBoundingClientRect()
                yaw = Math.max(-0.85, Math.min(0.65, ((pointer.x - (r.left + r.width * 0.45)) / innerWidth) * 1.7))
                pitch = Math.max(-0.3, Math.min(0.42, ((pointer.y - (r.top + r.height * 0.42)) / innerHeight) * 0.9))
            }
            // при прокрутке голова провожает взглядом линию: вниз и влево
            const sp = Math.max(0, Math.min(1, scrollY / (innerHeight * 0.7)))
            return { yaw: yaw - 0.45 * sp, pitch: pitch + 0.3 * sp }
        }

        const draw = () => {
            const S = size
            const M = S * MARGIN
            const k = S * 0.25
            const cx = S * 0.44 + M
            const cy = S * 0.4 + M
            const side = S + 2 * M

            for (let l = 0; l < LAGS; l++) {
                const w = l / (LAGS - 1)
                const yaw = s.yawH + (s.yawT - s.yawH) * w
                const pitch = s.pitchH + (s.pitchT - s.pitchH) * w
                rot.cy[l] = Math.cos(yaw)
                rot.sy[l] = Math.sin(yaw)
                rot.cp[l] = Math.cos(pitch)
                rot.sp[l] = Math.sin(pitch)
            }
            for (let i = 0; i < vcount; i++) {
                const l = lag[i]
                const j = i * 3
                const x1 = verts[j] * rot.cy[l] + verts[j + 2] * rot.sy[l]
                const z1 = -verts[j] * rot.sy[l] + verts[j + 2] * rot.cy[l]
                const yr = verts[j + 1] - PIVOT_Y
                const y = yr * rot.cp[l] - z1 * rot.sp[l] + PIVOT_Y
                const z = yr * rot.sp[l] + z1 * rot.cp[l]
                const persp = 1 / (1 - z * 0.1)
                rx[i] = x1
                ry[i] = y
                rz[i] = z
                px[i] = cx + k * x1 * persp
                py[i] = cy - k * y * persp
            }

            // грани: тыльные отбрасываем, остальным считаем тон по свету и глубину для порядка рисования
            let shown = 0
            for (let t = 0; t < tcount; t++) {
                if (born[t] > s.grow) continue
                const a = tris[t * 3]
                const b = tris[t * 3 + 1]
                const c = tris[t * 3 + 2]
                const ux = rx[b] - rx[a]
                const uy = ry[b] - ry[a]
                const uz = rz[b] - rz[a]
                const vx = rx[c] - rx[a]
                const vy = ry[c] - ry[a]
                const vz = rz[c] - rz[a]
                const nx = uy * vz - uz * vy
                const ny = uz * vx - ux * vz
                const nz = ux * vy - uy * vx
                if (nz <= 0) continue
                const lit = Math.max(0, (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / Math.hypot(nx, ny, nz))
                tone[t] = lit
                // пластинки бровей, глаз и рта рисуются поверх лица, а в глазу — слоями: белок, радужка, блик
                key[t] = (rz[a] + rz[b] + rz[c]) / 3 + OVER[mat[t]]
                order[shown++] = t
            }
            const visible = order.subarray(0, shown).sort((p, q) => key[p] - key[q])

            ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
            ctx.clearRect(0, 0, side, side)
            ctx.lineJoin = 'round'
            ctx.lineWidth = 0.8
            for (let n = 0; n < shown; n++) {
                const t = visible[n]
                const a = tris[t * 3]
                const b = tris[t * 3 + 1]
                const c = tris[t * 3 + 2]
                // кожа от светло-серого в тени до почти белого на свету, кудри тёмные, пластинки чёрные
                const m = mat[t]
                const g = m === SKIN ? 158 + 94 * Math.pow(tone[t], 0.9) : m === HAIR ? 26 + 92 * Math.pow(tone[t], 1.4) : m === INK ? 22 : 252
                const color = `rgb(${g | 0},${g | 0},${g | 0})`
                ctx.beginPath()
                ctx.moveTo(px[a], py[a])
                ctx.lineTo(px[b], py[b])
                ctx.lineTo(px[c], py[c])
                ctx.closePath()
                ctx.fillStyle = color
                // обводка тем же тоном закрывает волосяные щели между соседними гранями
                ctx.strokeStyle = color
                ctx.fill()
                ctx.stroke()
            }

            // низ растворяется: плечи уходят в фон, а не обрываются
            const fade = ctx.createLinearGradient(0, M + S * 0.74, 0, M + S * 0.94)
            fade.addColorStop(0, 'rgba(0,0,0,0)')
            fade.addColorStop(1, 'rgba(0,0,0,1)')
            ctx.globalCompositeOperation = 'destination-out'
            ctx.fillStyle = fade
            ctx.fillRect(0, M + S * 0.74, side, side)
            ctx.globalCompositeOperation = 'source-over'

            // волосок: от завитка на макушке петлёй к правому краю и отвесно вниз, в линию первого экрана
            const l = Math.round((LAGS - 1) * 0.4)
            const [hx, hy, hz] = head.sprout
            const x1 = hx * rot.cy[l] + hz * rot.sy[l]
            const z1 = -hx * rot.sy[l] + hz * rot.cy[l]
            const yr = hy - PIVOT_Y
            const persp = 1 / (1 - (yr * rot.sp[l] + z1 * rot.cp[l]) * 0.1)
            const ax = cx - M + k * x1 * persp
            const ay = cy - M - k * (yr * rot.cp[l] - z1 * rot.sp[l] + PIVOT_Y) * persp
            const ex = S
            const ey = S * 0.42
            const c1x = ax + S * 0.03
            const c1y = ay - S * 0.2
            const c2y = ey - S * 0.26
            let d = ''
            // дуга от макушки до оси
            for (let i = 0; i <= 40; i++) {
                const t = i / 40
                const m = 1 - t
                const x = m * m * m * ax + 3 * m * m * t * c1x + 3 * m * t * t * ex + t * t * t * ex
                const y = m * m * m * ay + 3 * m * m * t * c1y + 3 * m * t * t * c2y + t * t * t * ey
                d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`
            }
            // локон: вдоль оси витки пружины, каждый следующий мельче. Радиус до нуля не доходит: локон кончается
            // на целом витке, где прядь сама возвращается на ось отвесно, поэтому переход в линию без излома
            const TURNS = 5
            const span = S * 0.46
            for (let i = 1; i <= 220; i++) {
                const u = i / 220
                const a = Math.PI * 2 * TURNS * u
                const r = S * 0.042 * (1 - 0.45 * u)
                d += `L${(ex - r * (1 - Math.cos(a))).toFixed(2)} ${(ey + span * u + r * Math.sin(a)).toFixed(2)}`
            }
            hair.setAttribute('d', `${d}V${S}`)
            hair.style.strokeDashoffset = String(1 - Math.max(0, Math.min(1, (s.grow - 0.3) / 0.7)))
        }

        const frame = (now: number) => {
            raf = 0
            const dt = Math.min((now - last) / 1000 || 0.016, 0.034)
            last = now
            const t = target()
            const ease = 1 - Math.exp(-dt * 9)
            s.yawH += (t.yaw - s.yawH) * ease
            s.pitchH += (t.pitch - s.pitchH) * ease
            s.vy += (90 * (s.yawH - s.yawT) - 8 * s.vy) * dt
            s.vp += (90 * (s.pitchH - s.pitchT) - 8 * s.vp) * dt
            s.yawT += s.vy * dt
            s.pitchT += s.vp * dt
            if (!still) s.grow = 1 - Math.pow(1 - Math.min(1, (now - start) / 1400), 3)
            draw()
            const moving =
                s.grow < 1 ||
                Math.abs(t.yaw - s.yawH) + Math.abs(t.pitch - s.pitchH) > 0.0015 ||
                Math.abs(s.yawH - s.yawT) + Math.abs(s.pitchH - s.pitchT) + Math.abs(s.vy) + Math.abs(s.vp) > 0.004
            if (moving) kick()
        }

        // кадры идут, только пока что-то движется; за экраном голова не рисуется
        const kick = () => {
            if (raf || (s.grow === 1 && el.getBoundingClientRect().bottom < 0)) return
            last = last || performance.now()
            raf = requestAnimationFrame(frame)
        }

        const resize = () => {
            size = el.clientWidth
            ratio = Math.min(devicePixelRatio || 1, 2)
            cv.width = Math.round(size * (1 + 2 * MARGIN) * ratio)
            cv.height = cv.width
            if (raf) return
            draw()
            kick()
        }
        const move = (e: PointerEvent) => {
            if (e.pointerType === 'touch') return
            pointer.x = e.clientX
            pointer.y = e.clientY
            pointer.on = true
            last = 0
            kick()
        }
        const scroll = () => {
            last = 0
            kick()
        }

        const observer = new ResizeObserver(resize)
        observer.observe(el)
        if (!still) {
            addEventListener('pointermove', move, { passive: true })
            addEventListener('scroll', scroll, { passive: true })
        }
        return () => {
            observer.disconnect()
            removeEventListener('pointermove', move)
            removeEventListener('scroll', scroll)
            cancelAnimationFrame(raf)
        }
    }, [desktop])

    return (
        <div ref={box} className="head" aria-hidden="true">
            <canvas ref={canvas} />
            <svg>
                <path ref={strand} pathLength={1} />
            </svg>
            {/* метка начала линии для HeroLines: низ блока на оси */}
            <span className="tail" />
        </div>
    )
}
