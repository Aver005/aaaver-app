import { getSetting, requireDb, setSetting } from '../db'
import { json } from '../lib/http'

const KEY = 'decor'
/** пока в панели ничего не выбирали, украшений нет: выкатка сама ничего не включает */
const DEFAULT = 'off'
/** Какие темы бывают, знает только фронтенд: новая тема не должна требовать правки сервера */
const MODE = /^[a-z0-9-]{1,32}$/

/** GET /api/decor — включённая праздничная тема: имя, `auto` или `off` */
export async function handleDecor(): Promise<Response> {
    requireDb()
    return json({ mode: (await getSetting(KEY)) ?? DEFAULT })
}

export async function saveDecorForAdmin(req: Request): Promise<Response> {
    const body = (await req.json().catch(() => null)) as { mode?: unknown } | null
    const mode = body?.mode
    if (typeof mode !== 'string' || !MODE.test(mode)) {
        return json({ error: 'validation', detail: 'Ожидается имя темы, auto или off' }, 400)
    }
    await setSetting(KEY, mode)
    return json({ mode })
}
