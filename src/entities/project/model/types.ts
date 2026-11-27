import type { L10n } from '@/shared/i18n'

export interface Project {
    id: string
    title: string
    url?: string
    /** Без снимка карточка показывает плашку с названием */
    image?: string
    /** Карточка во всю ширину сетки, с низкой плашкой */
    wide?: boolean
    /** Все изображения галереи; первый элемент — акцентное изображение по умолчанию */
    gallery?: string[]
    /** Полное описание: llms.txt и JSON-LD */
    description: L10n
    /** Одна фраза для карточки */
    summary: L10n
    tags: string[]
    /** Трейлер по клику на снимок: wide — для экранов шире высоты, tall — для вертикальных */
    trailer?: ProjectTrailer
}

export interface ProjectTrailer {
    wide: { video: string; poster: string }
    tall: { video: string; poster: string }
}

export interface SiblingPair {
    brothers: [Project, Project]
}
