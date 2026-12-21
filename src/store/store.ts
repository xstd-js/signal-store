import { signal, type WritableSignal } from '@xstd/signal';

/**
 * A writable signal holding a state object.
 */
export type Store<GState extends object> = WritableSignal<GState>;

/**
 * Creates a `Store` holding the provided initial state.
 *
 * A `Store` is the single source of truth for a piece of application state: it reactively holds
 * an immutable state object that any number of consumers can read, and it is meant to be updated
 * only through `Action`s, which replace the whole state instead of mutating it.
 *
 * @example
 * ```ts
 * import { store } from '@xstd/signal-store';
 *
 * interface Cart {
 *   readonly items: readonly string[];
 * }
 *
 * const cart = store<Cart>({ items: ['apple', 'banana'] });
 *
 * cart(); // { items: ['apple', 'banana'] }
 * cart.set({ items: ['apple'] });
 * ```
 */
export function store<GState extends object>(initialValue: GState): Store<GState> {
  return signal<GState>(initialValue);
}
