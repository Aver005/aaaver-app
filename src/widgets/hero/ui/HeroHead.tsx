import { useEffect, useRef, useState } from 'react'
import { createRenderer } from '../model/gl'
import { LAGS, makeHead } from '../model/head'

const DESKTOP = '(min-width: 900px)'
/** поза покоя: голова повёрнута к имени слева */
const REST = { yaw: -0.42, pitch: 0.06 }
/** поля холста вокруг блока, в долях его стороны; то же число в CSS у .head canvas */
const MARGIN = 0.2
/** точка, вокруг которой голова поворачивается на шее */
const PIVOT_Y = -0.55
/** свет сверху слева спереди; стоит на месте, поэтому при повороте головы грани меняют тон */
const LIGHT = [-0.5, 0.62, 0.6]

/**
 * Низкополигональный бюст, только на широких экранах: каждая грань залита одним тоном по свету.
 * Рисует видеокарта (model/gl.ts); без WebGL2 на широком экране остаётся плоский локон.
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
        if (!desktop || !el || !cv || !hair) return

        const head = makeHead()
        const gl = createRenderer(cv, head, LIGHT, PIVOT_Y)
        const section = el.closest('section')
        if (!gl) {
            section?.classList.add('no-gl')
            return
        }
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches
        // по четыре числа на ступень отставания: cos и sin поворота, cos и sin наклона
        const rot = new Float32Array(LAGS * 4)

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
                rot[l * 4] = Math.cos(yaw)
                rot[l * 4 + 1] = Math.sin(yaw)
                rot[l * 4 + 2] = Math.cos(pitch)
                rot[l * 4 + 3] = Math.sin(pitch)
            }
            gl.draw(rot, s.grow, [cx, cy, k, side])

            // волосок: продолжает кончик объёмного локона в ту же сторону, плавно выходит на ось и идёт отвесно вниз
            const l = LAGS - 1
            const [cyw, syw, cp, sp] = rot.subarray(l * 4, l * 4 + 4)
            const at = (p: number[]) => {
                const x1 = p[0] * cyw + p[2] * syw
                const z1 = -p[0] * syw + p[2] * cyw
                const yr = p[1] - PIVOT_Y
                const persp = 1 / (1 - (yr * sp + z1 * cp) * 0.1)
                return [cx - M + k * x1 * persp, cy - M - k * (yr * cp - z1 * sp + PIVOT_Y) * persp]
            }
            const [ax, ay] = at(head.tip)
            const [bx, by] = at(head.tipBack)
            const tl = Math.hypot(ax - bx, ay - by) || 1
            const ex = S
            // конец всегда на низу блока: там начинается левая ветка HeroLines. Раньше конец уезжал ниже
            // при наклоне головы, и над стыком торчал кусок линии
            const ey = S
            const reach = Math.max((ey - ay) * 0.45, S * 0.06)
            const c1x = ax + ((ax - bx) / tl) * reach
            const c1y = ay + ((ay - by) / tl) * reach
            const d = `M${bx.toFixed(2)} ${by.toFixed(2)}L${ax.toFixed(2)} ${ay.toFixed(2)}C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${ex} ${(ey - reach).toFixed(2)} ${ex} ${ey.toFixed(2)}`
            hair.setAttribute('d', `${d}V${S}`)
            hair.style.strokeDashoffset = String(1 - Math.max(0, Math.min(1, (s.grow - 0.85) / 0.15)))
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
            gl.resize(cv.width, cv.height)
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
            gl.dispose()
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
