import { computed, type Signal } from '@xstd/signal';
import type { Store } from '../store/store.ts';

/**
 * A function computing a value from a state and extra arguments.
 */
export interface QueryHotSelector<
  GState extends object,
  GArguments extends readonly unknown[],
  GReturn,
> {
  (state: GState, ...args: GArguments): GReturn;
}

/**
 * A function returning a `Signal` of the value computed from a `Store`'s state
 * and extra arguments.
 *
 * Each call returns its own signal.
 */
export interface HotSelector<
  GState extends object,
  GArguments extends readonly unknown[],
  GReturn,
> {
  (store: Store<GState>, ...args: GArguments): Signal<GReturn>;

  /** Computes the value from the provided state and arguments, without any reactivity. */
  query(state: GState, ...args: GArguments): GReturn;
}

/**
 * Creates a `HotSelector` from a query function taking extra arguments.
 *
 * A `HotSelector` is the parameterized variant of `Selector`: the query receives extra arguments —
 * a threshold, a search text, an id — and each call returns its own signal for that exact
 * combination of store and arguments. Use it for on-demand, parameterized views — filtering,
 * searching, comparing — where memoizing every combination is not worth it.
 *
 * @param query The function computing the value from the store's state and the extra arguments.
 * @returns A selector returning a new signal on each call, re-evaluating `query` when the store changes.
 *
 * @example
 * ```ts
 * import { hotSelector, store } from '@xstd/signal-store';
 *
 * interface Cart {
 *   readonly items: readonly string[];
 * }
 *
 * const selectHasAtLeast = hotSelector(
 *   (state: Cart, min: number): boolean => state.items.length >= min,
 * );
 *
 * const cart = store<Cart>({ items: ['apple'] });
 *
 * selectHasAtLeast(cart, 1)(); // true
 * selectHasAtLeast(cart, 2)(); // false
 * ```
 */
export function hotSelector<GState extends object, GArguments extends readonly unknown[], GReturn>(
  query: QueryHotSelector<GState, GArguments, GReturn>,
): HotSelector<GState, GArguments, GReturn> {
  return Object.assign(
    (store: Store<GState>, ...args: GArguments): Signal<GReturn> => {
      return computed<GReturn>((): GReturn => {
        return query(store(), ...args);
      });
    },
    {
      query,
    },
  );
}
