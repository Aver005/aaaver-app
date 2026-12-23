type Listener<T> = (value: T) => void

/** Событие между частями страницы, которые не знают друг о друге */
export function createSignal<T>() {
    const listeners = new Set<Listener<T>>()
    return {
        emit(value: T) {
            for (const listener of listeners) listener(value)
        },
        /** возвращает отписку */
        on(listener: Listener<T>): () => void {
            listeners.add(listener)
            return () => void listeners.delete(listener)
        },
    }
}
