import { useDecor } from '@/entities/decor'
import { useI18n } from '@/shared/i18n'

/** Вид гирлянды на выбор посетителя; виден, только когда есть из чего выбирать */
export function GarlandSwitch() {
    const { t, lx } = useI18n()
    const { theme, look, chooseLook } = useDecor()
    const looks = theme?.garland?.looks ?? []
    if (looks.length < 2) return null

    return (
        <div role="group" aria-label={t.footer.garland} className="-my-1 flex">
            {looks.map(({ id, label, Icon }) => (
                <button
                    key={id}
                    type="button"
                    onClick={() => chooseLook(id)}
                    aria-pressed={id === look?.id}
                    aria-label={lx(label)}
                    title={lx(label)}
                    className="grid size-7 cursor-pointer place-items-center opacity-35 hover:opacity-100 aria-pressed:opacity-80"
                >
                    <Icon />
                </button>
            ))}
        </div>
    )
}
