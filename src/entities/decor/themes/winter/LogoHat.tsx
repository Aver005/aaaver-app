/** Колпак на завитке логотипа: единственное место, где шапка видна и на телефоне */
export function LogoHat() {
    return (
        <svg
            viewBox="0 0 24 18"
            aria-hidden="true"
            className="absolute -top-[0.52em] left-[0.08em] w-[1.02em] rotate-12 overflow-visible"
        >
            <path d="M3 14.5C4.5 7 9 1.5 14 2C18.5 2.4 21 5.6 22 10L18 8.6L20 14.5Z" fill="#9a6664" />
            <path d="M14 2C18.5 2.4 21 5.6 22 10L18 8.6C17 6 15.6 4 14 2Z" fill="#6f4a49" />
            <rect x="1" y="13" width="20.5" height="4.4" rx="2.2" fill="#d9d4d3" />
            <circle cx="22" cy="11" r="2.6" fill="#d9d4d3" />
        </svg>
    )
}
