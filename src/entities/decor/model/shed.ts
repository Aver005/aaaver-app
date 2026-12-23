import { createSignal } from '@/shared/lib/signal'

/** Убор стряхнул накопленное: точка в координатах окна и сколько осыпалось, 0…1 */
export const shed = createSignal<{ x: number; y: number; spread: number; amount: number }>()
