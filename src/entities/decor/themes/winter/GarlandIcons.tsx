const props = {
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    className: 'size-4',
} as const

/** Лампочка на прямом проводе */
export function BulbIcon() {
    return (
        <svg {...props}>
            <path d="M1 3H15M6.8 3V5.4H9.2V3M6.8 5.4L5.4 8.6L8 13.4L10.6 8.6L9.2 5.4" />
        </svg>
    )
}

/** Два провода, один вьётся вокруг другого */
export function TwistIcon() {
    return (
        <svg {...props}>
            <path d="M1 8H15M1 8C2.6 3 4.4 3 6 8S9.4 13 11 8S13.8 4.4 15 5.6" />
            <circle cx="3.5" cy="4.2" r="1.3" fill="currentColor" stroke="none" />
            <circle cx="8.5" cy="11.8" r="1.3" fill="currentColor" stroke="none" />
        </svg>
    )
}
