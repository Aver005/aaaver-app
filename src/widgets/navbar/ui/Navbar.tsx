import { useEffect, useState } from 'react'
import { useDecor } from '@/entities/decor'
import { LocaleSwitch } from '@/features/locale-switch'
import { useI18n } from '@/shared/i18n'
import { cn } from '@/shared/lib/cn'
import { useScrollFrame } from '@/shared/lib/scroll'
import { Coil, CurlIcon } from '@/shared/ui'

const SECTIONS = ['projects', 'games', 'path', 'code', 'contact'] as const
type SectionId = (typeof SECTIONS)[number]

/** Капсула сверху: белеет над чёрными секциями, активный раздел подчёркнут волной */
export function Navbar() {
    const { t } = useI18n()
    const [open, setOpen] = useState(false)
    const [current, setCurrent] = useState<SectionId | null>(null)
    const [inverted, setInverted] = useState(false)

    useScrollFrame((viewport) => {
        let dark = false
        for (const el of document.querySelectorAll('[data-dark]')) {
            const r = el.getBoundingClientRect()
            if (r.top <= 40 && r.bottom > 40) dark = true
        }
        setInverted(dark)

        let active: SectionId | null = null
        for (const id of SECTIONS) {
            const el = document.getElementById(id)
            if (el && el.getBoundingClientRect().top <= viewport * 0.45) active = id
        }
        setCurrent(active)
    })

    useEffect(() => {
        if (!open) return
        const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
        document.body.style.overflow = 'hidden'
        addEventListener('keydown', close)
        return () => {
            document.body.style.overflow = ''
            removeEventListener('keydown', close)
        }
    }, [open])

    const links = (onClick?: () => void) =>
        SECTIONS.map((id) => (
            <a
                key={id}
                href={`#${id}`}
                onClick={onClick}
                aria-current={id === current ? 'true' : undefined}
                className="py-2 opacity-70 hover:opacity-100 aria-[current]:opacity-100 aria-[current]:wave aria-[current]:underline-offset-[6px]"
            >
                {t.nav[id]}
            </a>
        ))

    return (
        <>
            <header
                className={cn(
                    'fixed inset-x-3 top-3.5 z-30 mx-auto flex items-center justify-between gap-[clamp(14px,2vw,26px)] rounded-full border border-[rgb(128_128_128/.45)] bg-(--cb) py-1.5 pr-1.5 pl-4 text-[13px] leading-none whitespace-nowrap text-(--cf) min-[900px]:w-max',
                    inverted ? '[--cb:#fff] [--cf:#0a0a0a]' : '[--cb:#0a0a0a] [--cf:#fff]',
                )}
            >
                <a href="#top" aria-label={t.nav.home} className="flex items-center gap-1.75 text-sm font-medium">
                    <LogoMark />
                    <span>aaaver</span>
                </a>
                <nav aria-label={t.nav.sections} className="hidden gap-[clamp(14px,1.8vw,26px)] min-[900px]:flex">
                    {links()}
                </nav>
                <div className="flex items-center gap-1.5">
                    <LocaleSwitch />
                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        aria-label={t.nav.menuOpen}
                        aria-expanded={open}
                        aria-controls="menu"
                        className="cursor-pointer rounded-full bg-(--cf) px-3.5 py-2.25 text-xs text-(--cb) min-[900px]:hidden"
                    >
                        {t.nav.menu}
                    </button>
                </div>
            </header>

            <div
                id="menu"
                aria-hidden={!open}
                inert={!open}
                className={cn(
                    'fixed inset-0 z-40 flex flex-col bg-[#0a0a0a] px-(--pad) pt-5 pb-8 text-white transition-[opacity,visibility] duration-200 ease-linear',
                    open ? 'visible opacity-100' : 'invisible opacity-0',
                )}
            >
                <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.75 text-sm font-medium">
                        <LogoMark />
                        aaaver
                    </span>
                    <button
                        type="button"
                        onClick={() => setOpen(false)}
                        aria-label={t.nav.menuClose}
                        className="cursor-pointer rounded-full bg-white px-3.5 py-2.25 text-xs text-[#0a0a0a]"
                    >
                        {t.nav.close}
                    </button>
                </div>
                <nav
                    aria-label={t.nav.sections}
                    className="my-auto grid gap-1.5 text-[clamp(2.4rem,12vw,4rem)] leading-[1.15] font-[250]"
                >
                    {links(() => setOpen(false))}
                    <Coil className="mt-7 opacity-50" />
                </nav>
            </div>
        </>
    )
}

/** Завиток логотипа; тема праздника может что-то на него надеть */
function LogoMark() {
    const Mark = useDecor().theme?.LogoMark
    return (
        <span className="relative text-[17px]">
            <CurlIcon />
            {Mark && <Mark />}
        </span>
    )
}
