import { untracked } from '@xstd/signal';
import type { Store } from '../store/store.ts';

/**
 * A function computing the next state from the current state and extra arguments.
 */
export interface InvokeAction<GState extends object, GArguments extends readonly unknown[]> {
  (state: GState, ...args: GArguments): GState;
}

/**
 * A function updating a `Store`'s state with the next state computed from its current
 * state and extra arguments.
 */
export interface Action<GState extends object, GArguments extends readonly unknown[]> {
  (store: Store<GState>, ...args: GArguments): void;

  /** Computes and returns the next state, without updating the store. */
  invoke(state: GState, ...args: GArguments): GState;
}

/**
 * Creates an `Action` from an invoke function.
 *
 * An `Action` encapsulates a state transition: it computes the next state from the current one —
 * as a new immutable object — and writes it to the `Store`. Use it to keep every state change in
 * one testable place (`invoke` computes without applying), so components trigger intents instead
 * of rewriting state by hand.
 *
 * @param invoke The function computing the next state from the current state and the extra arguments.
 * @returns An action updating the store with the state returned by `invoke`.
 *
 * @example
 * ```ts
 * import { action, store } from '@xstd/signal-store';
 *
 * interface Cart {
 *   readonly items: readonly string[];
 * }
 *
 * const addItem = action((state: Cart, item: string): Cart => ({
 *   items: [...state.items, item],
 * }));
 *
 * const cart = store<Cart>({ items: ['apple'] });
 *
 * addItem(cart, 'banana');
 *
 * cart(); // { items: ['apple', 'banana'] }
 * ```
 */
export function action<GState extends object, GArguments extends readonly unknown[]>(
  invoke: InvokeAction<GState, GArguments>,
): Action<GState, GArguments> {
  return Object.assign(
    (store: Store<GState>, ...args: GArguments): void => {
      store.set(invoke(untracked(store), ...args));
    },
    {
      invoke,
    },
  );
}
