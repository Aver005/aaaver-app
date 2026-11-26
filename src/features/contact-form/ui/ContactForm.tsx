import { useEffect, useState } from 'react'
import { PRIVACY } from '@/shared/config/seo'
import { useI18n } from '@/shared/i18n'
import { CurlIcon } from '@/shared/ui'
import { useContactForm, type FormError } from '../model/useContactForm'
import { ConsentDialog } from './ConsentDialog'
import { SlideToSend, type SlideState } from './SlideToSend'

const field =
    'block w-full resize-none rounded-none border-0 border-b-[1.5px] border-fg bg-transparent pt-2 pb-3 text-[17px] leading-[1.4] placeholder:text-[#8a8a8a] focus:border-b-[3px] focus:pb-[10.5px] focus:outline-none disabled:opacity-60'

export function ContactForm() {
    const { locale, t } = useI18n()
    const { fields, setField, status, error, isValid, arm, submit } = useContactForm()
    const [resetSignal, setResetSignal] = useState(0)
    const [consentOpen, setConsentOpen] = useState(false)
    const done = status === 'success'

    // после ошибки ползунок возвращается в начало
    useEffect(() => {
        if (status === 'error') setResetSignal((n) => n + 1)
    }, [status, error])

    const slideState: SlideState = done
        ? 'success'
        : status === 'sending'
          ? 'sending'
          : !isValid
            ? 'disabled'
            : status === 'arming'
              ? 'arming'
              : 'ready'

    const slideLabel = {
        success: t.contact.slideDone,
        sending: t.contact.slideSending,
        arming: t.contact.slideArming,
        disabled: t.contact.slideIdle,
        ready: t.contact.slideIdle,
    }[slideState]

    const errorText: Record<NonNullable<FormError>, string> = {
        validation: t.contact.errValidation,
        'rate-limit': t.contact.errRateLimit,
        captcha: t.contact.errCaptcha,
        server: t.contact.errServer,
    }

    const message = done
        ? t.contact.success
        : status === 'error' && error
          ? errorText[error]
          : !fields.consent
            ? t.contact.consentRequired
            : t.contact.hint

    return (
        <form onSubmit={(e) => e.preventDefault()} noValidate className="relative grid gap-6.5">
            <label className="block">
                <span className="lab block">{t.contact.nameLabel}</span>
                <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    maxLength={100}
                    value={fields.name}
                    onChange={(e) => setField('name', e.target.value)}
                    onFocus={arm}
                    placeholder={t.contact.namePh}
                    className={field}
                    disabled={done}
                />
            </label>
            <label className="block">
                <span className="lab block">{t.contact.contactLabel}</span>
                <input
                    type="text"
                    name="reach"
                    autoComplete="off"
                    maxLength={150}
                    value={fields.contact}
                    onChange={(e) => setField('contact', e.target.value)}
                    onFocus={arm}
                    placeholder={t.contact.contactPh}
                    className={field}
                    disabled={done}
                />
            </label>
            <label className="block">
                <span className="lab block">{t.contact.messageLabel}</span>
                <textarea
                    name="msg"
                    rows={2}
                    maxLength={4000}
                    value={fields.message}
                    onChange={(e) => setField('message', e.target.value)}
                    onFocus={arm}
                    placeholder={t.contact.messagePh}
                    className={field}
                    disabled={done}
                />
            </label>

            <div className="flex items-start gap-3 text-[13px] leading-[1.45] text-mut">
                <label className="relative flex flex-none cursor-pointer">
                    <input
                        type="checkbox"
                        name="consent"
                        checked={fields.consent}
                        onChange={(e) => setField('consent', e.target.checked)}
                        disabled={done}
                        className="peer size-6 cursor-pointer appearance-none rounded-full border-[1.5px] border-fg checked:bg-fg"
                        aria-describedby="consent-text"
                    />
                    {/* размер значка 1em, а cn классы не сливает: задаём шрифт, а не size-4 */}
                    <CurlIcon className="pointer-events-none absolute inset-1 stroke-[2.2] text-[16px] text-bg opacity-0 peer-checked:opacity-100" />
                </label>
                <span id="consent-text">
                    {t.contact.consentLabel}:{' '}
                    <button
                        type="button"
                        onClick={() => setConsentOpen(true)}
                        className="cursor-pointer text-fg wave underline-offset-4"
                    >
                        {t.contact.consentOpen}
                    </button>
                    {' / '}
                    {/* обычная ссылка в DOM: политика должна быть доступна на странице с формой */}
                    <a href={PRIVACY[locale].path} className="text-fg wave underline-offset-4">
                        {t.contact.policyLink}
                    </a>
                </span>
            </div>

            {/* honeypot: люди его не видят, боты заполняют */}
            <div aria-hidden="true" className="absolute top-0 -left-[9999px] size-0 overflow-hidden">
                <label>
                    Website
                    <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={fields.website}
                        onChange={(e) => setField('website', e.target.value)}
                    />
                </label>
            </div>

            <SlideToSend state={slideState} label={slideLabel} onComplete={submit} resetSignal={resetSignal} />

            <p role={status === 'error' ? 'alert' : 'status'} className="min-h-[1.5em] text-sm">
                {message}
            </p>

            {consentOpen && <ConsentDialog onClose={() => setConsentOpen(false)} />}
        </form>
    )
}
