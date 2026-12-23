import type { Headwear } from '@/entities/decor'
import { rgb } from '@/shared/lib/color'
import { LAGS, WEAR, type Head } from './head'

/**
 * Отрисовка бюста видеокартой (WebGL2). Геометрия и свет те же, что считались на канвасе 2D:
 * каждая вершина поворачивается со своей ступенью отставания, тон грани — по её плоской нормали.
 * Порядок граней решает буфер глубины, поэтому сортировки и обводки от щелей больше нет.
 */

const VERTEX = `#version 300 es
in vec3 aPos;
in vec4 aInfo;
uniform vec4 uRot[${LAGS}];
uniform vec4 uView;
uniform float uGrow;
uniform float uPivot;
out vec3 vP;
flat out vec2 vMat;
void main() {
    vec4 r = uRot[int(aInfo.x)];
    float x1 = aPos.x * r.x + aPos.z * r.y;
    float z1 = -aPos.x * r.y + aPos.z * r.x;
    float yr = aPos.y - uPivot;
    float y = yr * r.z - z1 * r.w + uPivot;
    float z = yr * r.w + z1 * r.z;
    float persp = 1.0 / (1.0 - z * 0.1);
    float px = uView.x + uView.z * x1 * persp;
    float py = uView.y - uView.z * y * persp;
    vP = vec3(x1, y, z);
    vMat = aInfo.yz;
    // пластинки бровей, глаз и рта всегда поверх лица, а в глазу слоями: белок, радужка, блик. Сдвиги те же, что
    // были в сортировке на канвасе: с меньшими край глазницы срезал радужку при повороте головы
    float m = aInfo.y;
    float over = m == 2.0 ? 0.22 : m == 3.0 ? 0.1 : m == 4.0 ? 0.34 : 0.0;
    gl_Position = vec4(px / uView.w * 2.0 - 1.0, 1.0 - py / uView.w * 2.0, -(z + over) / 4.0, 1.0);
    // грань ещё не выросла: уводим за пределы экрана
    if (aInfo.w > uGrow) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vP;
flat in vec2 vMat;
uniform vec3 uLight;
uniform vec3 uTint[4];
uniform vec3 uDustTint;
uniform float uDust;
out vec4 color;
void main() {
    // плоская нормаль грани из производных положения: тон одинаков по всей грани, как на канвасе
    vec3 n = normalize(cross(dFdx(vP), dFdy(vP)));
    if (n.z < 0.0) n = -n;
    float lit = max(0.0, dot(n, uLight));
    float m = vMat.x;
    if (m >= ${WEAR}.0) {
        float shade = 0.42 + 0.72 * pow(lit, 0.9);
        // грани, глядящие вверх, засыпает по одной: очередь у каждой своя
        float turn = 0.72 - n.y * 0.6 + vMat.y * 0.3;
        float cover = n.y > 0.2 ? smoothstep(turn - 0.05, turn + 0.05, uDust) : 0.0;
        color = vec4(mix(uTint[int(m) - ${WEAR}] * shade, uDustTint * (0.72 + 0.28 * lit), cover), 1.0);
        return;
    }
    // кожа от светло-серого в тени до почти белого на свету, кудри тёмные, пластинки чёрные, белок и блик белые
    float g = m == 0.0 ? 158.0 + 94.0 * pow(lit, 0.9) : m == 1.0 ? 26.0 + 92.0 * pow(lit, 1.4) : m == 2.0 ? 22.0 : 252.0;
    // кончик локона темнеет до цвета линии
    g = mix(g, 10.0, vMat.y) / 255.0;
    color = vec4(vec3(g), 1.0);
}`

/** цвет в долях единицы, как его ждёт шейдер */
const channels = (hex: string) => rgb(hex).map((v) => v / 255)

export interface Renderer {
    /** rot — по четыре числа на ступень отставания: cos и sin поворота, cos и sin наклона */
    draw(rot: Float32Array, grow: number, view: [number, number, number, number], dust: number): void
    resize(width: number, height: number): void
    dispose(): void
}

function shader(gl: WebGL2RenderingContext, type: number, source: string) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, source)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
    return s
}

/** null — WebGL2 недоступен; тогда на широком экране остаётся плоский локон */
export function createRenderer(
    canvas: HTMLCanvasElement,
    head: Head,
    light: number[],
    pivot: number,
    headwear?: Headwear,
): Renderer | null {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true })
    if (!gl) return null

    const program = gl.createProgram()!
    gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
    gl.useProgram(program)

    // каждая грань — три своих вершины: материал, затемнение и время появления у них общие
    const { verts, lag, tris, mat, ink, born } = head
    const count = tris.length
    const pos = new Float32Array(count * 3)
    const info = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
        const v = tris[i]
        const t = (i / 3) | 0
        pos.set(verts.subarray(v * 3, v * 3 + 3), i * 3)
        info[i * 4] = lag[v]
        info[i * 4 + 1] = mat[t]
        info[i * 4 + 2] = ink[t]
        info[i * 4 + 3] = born[t]
    }
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    const buffers = [
        [pos, 'aPos', 3],
        [info, 'aInfo', 4],
    ] as const
    const created = buffers.map(([data, name, size]) => {
        const b = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, b)
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
        const at = gl.getAttribLocation(program, name)
        gl.enableVertexAttribArray(at)
        gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0)
        return b
    })

    const uRot = gl.getUniformLocation(program, 'uRot')
    const uView = gl.getUniformLocation(program, 'uView')
    const uGrow = gl.getUniformLocation(program, 'uGrow')
    const uDust = gl.getUniformLocation(program, 'uDust')
    gl.uniform1f(gl.getUniformLocation(program, 'uPivot'), pivot)
    gl.uniform3f(gl.getUniformLocation(program, 'uLight'), light[0], light[1], light[2])
    if (headwear) {
        gl.uniform3fv(gl.getUniformLocation(program, 'uTint'), headwear.tints.flatMap(channels))
        if (headwear.dust) gl.uniform3fv(gl.getUniformLocation(program, 'uDustTint'), channels(headwear.dust.color))
    }
    gl.enable(gl.DEPTH_TEST)
    gl.clearColor(0, 0, 0, 0)

    return {
        draw(rot, grow, view, dust) {
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
            gl.uniform4fv(uRot, rot)
            gl.uniform4f(uView, view[0], view[1], view[2], view[3])
            gl.uniform1f(uGrow, grow)
            gl.uniform1f(uDust, dust)
            gl.drawArrays(gl.TRIANGLES, 0, count)
        },
        resize(width, height) {
            gl.viewport(0, 0, width, height)
        },
        dispose() {
            created.forEach((b) => gl.deleteBuffer(b))
            gl.deleteVertexArray(vao)
            gl.deleteProgram(program)
        },
    }
}
