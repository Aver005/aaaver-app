import type { RepoInfo } from '@/shared/api'

export function RepoRow({ repo }: { repo: RepoInfo }) {
    return (
        <li className="border-t border-hair">
            <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid grid-cols-[104px_1fr] gap-x-4 py-3 text-sm leading-[1.45]"
            >
                <span className="text-mut">{repo.language ?? '—'}</span>
                <b className="font-medium group-hover:wave">{repo.name}</b>
            </a>
        </li>
    )
}
