import { GarlandSwitch } from '@/features/garland-switch'
import { PRIVACY } from '@/shared/config/seo'
import { useI18n } from '@/shared/i18n'

const REPO_URL = 'https://github.com/Aver005/aaaver-app'

export function Footer() {
    const { locale, t } = useI18n()

    return (
        <footer className="tone tone-grey py-7 text-[13px]">
            <div className="wrap flex flex-wrap justify-between gap-x-7 gap-y-2.5">
                <p>
                    {t.footer.rights} / {t.footer.curls}
                </p>
                <nav className="flex flex-wrap gap-x-6 gap-y-2.5">
                    <GarlandSwitch />
                    <a href={PRIVACY[locale].path} className="hover:wave">
                        {t.footer.privacy}
                    </a>
                    <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="hover:wave">
                        {t.footer.source}
                    </a>
                    <a href="#top" className="hover:wave">
                        {t.footer.top} ↑
                    </a>
                </nav>
            </div>
        </footer>
    )
}
