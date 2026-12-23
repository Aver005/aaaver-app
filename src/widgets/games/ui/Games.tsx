import { useI18n } from '@/shared/i18n'
import { GAMES, ProjectCard } from '@/entities/project'

/** У игр нет демок в слотах aaaver.ru, карточки ведут по ссылкам из данных */
const NO_LIVE_SITES: ReadonlySet<string> = new Set()

/** Чёрный экран между «Проектами» и «Путём»: свои игры. Отвес из «Проектов» идёт здесь белым, поэтому поле справа то же */
export function Games() {
    const { t } = useI18n()

    return (
        <section id="games" data-dark="" className="tone tone-dark py-[clamp(88px,13vh,168px)]">
            <div className="wrap plumb">
                <h2 className="text-[clamp(2.5rem,6.4vw,5.5rem)] leading-none font-[250] tracking-[-0.04em]">
                    {t.games.title}
                </h2>
                <p className="mt-4.5 max-w-[34em] text-[15px] text-balance text-mut min-[900px]:text-base">
                    {t.games.subtitle}
                </p>
                <div className="mt-[clamp(48px,8vh,96px)] grid gap-x-8 gap-y-14 min-[760px]:grid-cols-2 min-[760px]:gap-x-10 min-[760px]:gap-y-18">
                    {GAMES.map((game) => (
                        <ProjectCard key={game.id} project={game} liveSites={NO_LIVE_SITES} />
                    ))}
                </div>
            </div>
        </section>
    )
}
