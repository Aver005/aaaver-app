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
}

export interface SiblingPair {
    brothers: [Project, Project]
}
