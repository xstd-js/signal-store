import { computed, type Signal } from '@xstd/signal';
import type { Store } from '../store/store.ts';

/**
 * A function computing a value from a state.
 */
export interface QuerySelector<GState extends object, GReturn> {
  (state: GState): GReturn;
}

/**
 * A function returning a `Signal` of the value computed from a `Store`'s state.
 *
 * Calling it again with the same store returns the same signal, kept up to date
 * with the store.
 */
export interface Selector<GState extends object, GReturn> {
  (store: Store<GState>): Signal<GReturn>;

  /** Computes the value from the provided state, without any reactivity. */
  query(state: GState): GReturn;
}

/**
 * Creates a `Selector` from a query function.
 *
 * A `Selector` projects the state into a derived, reactive value — a total, a filtered list, a
 * boolean. The derived signal is memoized per store and re-evaluated only when that store changes.
 * Use it wherever several consumers need the same view of the state without recomputing it
 * everywhere.
 *
 * @param query The function computing the value from the store's state.
 * @returns A selector returning one signal per store, re-evaluating `query` when the store changes.
 *
 * @example
 * ```ts
 * import { effect } from '@xstd/signal';
 * import { selector, store } from '@xstd/signal-store';
 *
 * interface Cart {
 *   readonly items: readonly string[];
 * }
 *
 * const selectItemsCount = selector((state: Cart): number => state.items.length);
 *
 * const cart = store<Cart>({ items: ['apple'] });
 * const itemsCount = selectItemsCount(cart); // same signal returned on next calls
 *
 * effect((): void => {
 *   console.log(itemsCount()); // logs 1, re-runs when the cart changes
 * });
 * ```
 */
export function selector<GState extends object, GReturn>(
  query: QuerySelector<GState, GReturn>,
): Selector<GState, GReturn> {
  const map = new WeakMap<Store<GState>, Signal<GReturn>>();

  return Object.assign(
    (store: Store<GState>): Signal<GReturn> => {
      return map.getOrInsertComputed(store, (): Signal<GReturn> => {
        return computed<GReturn>((): GReturn => {
          return query(store());
        });
      });
    },
    {
      query,
    },
  );
}
