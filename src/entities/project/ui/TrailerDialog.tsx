import { useEffect, useRef } from 'react'
import { useI18n } from '@/shared/i18n'
import type { ProjectTrailer } from '../model/types'

interface TrailerDialogProps {
    title: string
    trailer: ProjectTrailer
    onClose: () => void
}

/** Трейлер во весь экран; вертикальная версия — когда экран выше, чем шире */
export function TrailerDialog({ title, trailer, onClose }: TrailerDialogProps) {
    const { t } = useI18n()
    const dialog = useRef<HTMLDialogElement>(null)
    const tall = window.matchMedia('(max-aspect-ratio: 1/1)').matches
    const cut = tall ? trailer.tall : trailer.wide

    // без close() в очистке: событие close пришло бы после повторного монтирования StrictMode и закрыло окно
    useEffect(() => {
        if (!dialog.current?.open) dialog.current?.showModal()
    }, [])

    return (
        <dialog
            ref={dialog}
            onClose={onClose}
            onClick={(e) => e.target === e.currentTarget && onClose()}
            aria-label={`${title}: ${t.projects.trailer}`}
            className="m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 backdrop:bg-black/90"
        >
            <video
                src={cut.video}
                poster={cut.poster}
                controls
                autoPlay
                playsInline
                preload="auto"
                className={
                    tall
                        ? 'block h-[min(88svh,calc((100vw-24px)*16/9))] w-auto rounded-[14px] bg-black'
                        : 'block h-auto w-[min(92vw,calc(86svh*16/9))] rounded-[14px] bg-black'
                }
            />
            <button
                type="button"
                onClick={onClose}
                className="fixed top-4 right-4 cursor-pointer rounded-full bg-white px-3.5 py-2.25 text-xs text-[#0a0a0a]"
            >
                {t.nav.close}
            </button>
        </dialog>
    )
}
