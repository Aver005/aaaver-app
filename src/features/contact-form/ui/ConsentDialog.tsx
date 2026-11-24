import { useEffect, useRef } from 'react'
import { useI18n } from '@/shared/i18n'

/** Текст согласия по 152-ФЗ; политика обещает, что он открывается рядом с отметкой */
export function ConsentDialog({ onClose }: { onClose: () => void }) {
    const { t } = useI18n()
    const dialog = useRef<HTMLDialogElement>(null)

    // без close() в очистке: событие close пришло бы после повторного монтирования StrictMode и закрыло окно
    useEffect(() => {
        if (!dialog.current?.open) dialog.current?.showModal()
    }, [])

    return (
        <dialog
            ref={dialog}
            onClose={onClose}
            onClick={(e) => e.target === e.currentTarget && onClose()}
            aria-labelledby="consent-title"
            className="tone tone-dark m-auto max-h-[min(90svh,780px)] w-[calc(100%-32px)] max-w-3xl overflow-hidden rounded-[22px] p-0 backdrop:bg-black/70"
        >
            <div className="flex max-h-[min(90svh,780px)] flex-col">
                <div className="flex items-start justify-between gap-4 border-b border-hair px-5 py-5 sm:px-7">
                    <div>
                        <p className="lab">152-ФЗ ~ consent</p>
                        <h3 id="consent-title" className="mt-2 text-xl leading-tight font-light sm:text-2xl">
                            {t.contact.consentModalTitle}
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer rounded-full bg-white px-3.5 py-2.25 text-xs text-[#0a0a0a]"
                    >
                        {t.nav.close}
                    </button>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
                    <p className="text-sm leading-relaxed text-mut">{t.contact.consentModalLead}</p>
                    <div className="mt-6 grid">
                        {t.contact.consentSections.map((section) => (
                            <section key={section.title} className="border-t border-hair py-4">
                                <h4 className="lab">{section.title}</h4>
                                <p className="mt-2 text-sm leading-relaxed">{section.body}</p>
                            </section>
                        ))}
                    </div>
                </div>
                <div className="border-t border-hair px-5 py-5 sm:px-7">
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-full cursor-pointer rounded-full bg-white py-4 text-sm text-[#0a0a0a]"
                    >
                        {t.contact.consentClose}
                    </button>
                </div>
            </div>
        </dialog>
    )
}
