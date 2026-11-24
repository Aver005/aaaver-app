import { Hero } from '@/widgets/hero'
import { Projects } from '@/widgets/projects'
import { Path } from '@/widgets/path'
import { Code } from '@/widgets/code'
import { Contact } from '@/widgets/contact'

export function HomePage() {
    return (
        <main>
            <Hero />
            <Projects />
            <Path />
            <Code />
            <Contact />
        </main>
    )
}
