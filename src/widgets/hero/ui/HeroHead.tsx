import { useEffect, useRef } from 'react'
import { shed, useDecor } from '@/entities/decor'
import { DESKTOP, prefersStill, useMedia } from '@/shared/lib/media'
import type { V3 } from '@/shared/lib/mesh'
import { createRenderer } from '../model/gl'
import { LAGS, makeHead } from '../model/head'

/** поза покоя: голова повёрнута к имени слева */
const REST = { yaw: -0.42, pitch: 0.06 }
/** поля холста вокруг блока, в долях его стороны; то же число в CSS у .head canvas */
const MARGIN = 0.2
/** точка, вокруг которой голова поворачивается на шее */
const PIVOT_Y = -0.55
/** свет сверху слева спереди; стоит на месте, поэтому при повороте головы грани меняют тон */
const LIGHT = [-0.5, 0.62, 0.6]
/** снег на уборе: полный слой (выше 0.5 белая шапка теряется на белом фоне), сколько его при загрузке, шаг перерисовки в мс, скорость поворота, с которой он слетает, рад/с */
const DUST = { full: 0.5, start: 0.4, tick: 400, shake: 2.4 }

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
    /** бюст уже вырос: когда тема приехала поздно, он пересобирается без повторного появления */
    const grown = useRef(false)
    const desktop = useMedia(DESKTOP)
    const { ready, theme } = useDecor()
    const headwear = theme?.headwear

    useEffect(() => {
        const el = box.current
        const cv = canvas.current
        const hair = strand.current
        if (!desktop || !ready || !el || !cv || !hair) return

        const head = makeHead(headwear)
        const gl = createRenderer(cv, head, LIGHT, PIVOT_Y, headwear)
        const section = el.closest('section')
        if (!gl) {
            section?.classList.add('no-gl')
            return
        }
        const still = prefersStill()
        // по четыре числа на ступень отставания: cos и sin поворота, cos и sin наклона
        const rot = new Float32Array(LAGS * 4)

        let size = 0
        let ratio = 1
        let raf = 0
        let last = 0
        const start = performance.now()
        const pointer = { x: 0, y: 0, on: false }
        // h — голова, t — самые дальние комки кудрей (догоняют голову пружиной), v — их скорость
        const s = { yawH: REST.yaw, pitchH: REST.pitch, yawT: REST.yaw, pitchT: REST.pitch, vy: 0, vp: 0, grow: still || grown.current ? 1 : 0 }
        const dust = headwear?.dust
        let layer = dust ? DUST.start : 0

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

        /** центр головы и масштаб в пикселях холста */
        const view = () => {
            const M = size * MARGIN
            return { M, k: size * 0.25, cx: size * 0.44 + M, cy: size * 0.4 + M, side: size + 2 * M }
        }

        /** точка головы в пикселях блока; lag — ступень отставания, с которой она движется */
        const project = (p: V3, lag: number) => {
            const { M, k, cx, cy } = view()
            const [cyw, syw, cp, sp] = rot.subarray(lag * 4, lag * 4 + 4)
            const x1 = p[0] * cyw + p[2] * syw
            const z1 = -p[0] * syw + p[2] * cyw
            const yr = p[1] - PIVOT_Y
            const persp = 1 / (1 - (yr * sp + z1 * cp) * 0.1)
            return [cx - M + k * x1 * persp, cy - M - k * (yr * cp - z1 * sp + PIVOT_Y) * persp]
        }

        const draw = () => {
            const S = size
            const { k, cx, cy, side } = view()

            for (let l = 0; l < LAGS; l++) {
                const w = l / (LAGS - 1)
                const yaw = s.yawH + (s.yawT - s.yawH) * w
                const pitch = s.pitchH + (s.pitchT - s.pitchH) * w
                rot[l * 4] = Math.cos(yaw)
                rot[l * 4 + 1] = Math.sin(yaw)
                rot[l * 4 + 2] = Math.cos(pitch)
                rot[l * 4 + 3] = Math.sin(pitch)
            }
            gl.draw(rot, s.grow, [cx, cy, k, side], layer)

            // волосок: продолжает кончик объёмного локона в ту же сторону, плавно выходит на ось и идёт отвесно вниз
            const [ax, ay] = project(head.tip, LAGS - 1)
            const [bx, by] = project(head.tipBack, LAGS - 1)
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

        /** резкий поворот стряхивает снег с убора; дальше хлопья падают уже на холсте праздника */
        const shake = (speed: number) => {
            if (!dust || layer < 0.15 || speed < DUST.shake) return
            const [x, y] = project(dust.crown, 0)
            const r = el.getBoundingClientRect()
            shed.emit({ x: r.left + x, y: r.top + y, spread: size * 0.18, amount: layer / DUST.full })
            layer = 0
        }

        // копится и без движения головы, поэтому изредка перерисовываем и в покое
        const settle = () => {
            if (!dust || document.hidden || s.grow < 1 || layer >= DUST.full || el.getBoundingClientRect().bottom < 0) return
            layer = Math.min(DUST.full, layer + (DUST.full * DUST.tick) / 1000 / dust.seconds)
            if (!raf) draw()
        }

        const frame = (now: number) => {
            raf = 0
            const dt = Math.min((now - last) / 1000 || 0.016, 0.034)
            last = now
            const t = target()
            const ease = 1 - Math.exp(-dt * 9)
            const turn = Math.hypot(t.yaw - s.yawH, t.pitch - s.pitchH) * ease
            s.yawH += (t.yaw - s.yawH) * ease
            s.pitchH += (t.pitch - s.pitchH) * ease
            shake(turn / dt)
            s.vy += (90 * (s.yawH - s.yawT) - 8 * s.vy) * dt
            s.vp += (90 * (s.pitchH - s.pitchT) - 8 * s.vp) * dt
            s.yawT += s.vy * dt
            s.pitchT += s.vp * dt
            if (!still && !grown.current) s.grow = 1 - Math.pow(1 - Math.min(1, (now - start) / 1400), 3)
            grown.current ||= s.grow === 1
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
        const timer = dust && !still ? setInterval(settle, DUST.tick) : undefined
        return () => {
            clearInterval(timer)
            observer.disconnect()
            removeEventListener('pointermove', move)
            removeEventListener('scroll', scroll)
            cancelAnimationFrame(raf)
            gl.dispose()
        }
    }, [desktop, ready, headwear])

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
