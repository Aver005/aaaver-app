import type { ReactNode } from 'react'
import { useDecor } from '@/entities/decor'
import { useI18n } from '@/shared/i18n'

/** Украшения на выбор посетителя: вид гирлянды или обычный сайт; без праздника переключателя нет */
export function DecorSwitch() {
    const { t, lx } = useI18n()
    const { offered, look, hidden, chooseLook, setHidden } = useDecor()
    if (!offered) return null

    return (
        <div role="group" aria-label={t.footer.decor} className="-my-1 flex">
            {offered.garland?.looks.map(({ id, label, Icon }) => (
                <Option key={id} label={lx(label)} active={!hidden && id === look?.id} onClick={() => chooseLook(id)}>
                    <Icon />
                </Option>
            ))}
            {/* повторное нажатие возвращает украшения: у темы может не быть гирлянды */}
            <Option label={t.footer.decorOff} active={hidden} onClick={() => setHidden(!hidden)}>
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-none stroke-current stroke-[1.2]">
                    <circle cx="8" cy="8" r="5.4" />
                    <path d="M4.2 11.8L11.8 4.2" />
                </svg>
            </Option>
        </div>
    )
}

interface OptionProps {
    label: string
    active: boolean
    onClick: () => void
    children: ReactNode
}

function Option({ label, active, onClick, children }: OptionProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            aria-label={label}
            title={label}
            className="grid size-7 cursor-pointer place-items-center opacity-35 hover:opacity-100 aria-pressed:opacity-80"
        >
            {children}
        </button>
    )
}
